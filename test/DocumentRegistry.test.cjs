const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DocumentRegistry", function () {
  let registry, owner, issuer, alice, bob;

  beforeEach(async function () {
    [owner, issuer, alice, bob] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("DocumentRegistry");
    registry = await Factory.deploy(owner.address);
    await registry.waitForDeployment();
  });

  describe("Registration", function () {
    it("registers a document successfully", async function () {
      const hash = "QmTestHash1";
      await registry.connect(alice).registerDocument(hash, "Doc1", "pdf", "cid1");
      const v = await registry.verifyDocument(hash);
      expect(v[0]).to.equal(true);
      expect(v[4]).to.equal("Doc1");
      expect(v[6].startsWith("CL-")).to.equal(true);
    });

    it("emits DocumentRegistered with correct args", async function () {
      const hash = "QmTestHash2";
      const tx = await registry.connect(alice).registerDocument(hash, "Doc2", "pdf", "cid2");
      const receipt = await tx.wait();
      const log = receipt.logs.find((l) => {
        try {
          const parsed = registry.interface.parseLog(l);
          return parsed && parsed.name === "DocumentRegistered";
        } catch {
          return false;
        }
      });
      expect(log).to.not.be.undefined;
      const ev = registry.interface.parseLog(log);
      expect(ev.args.hash.hash).to.equal(ethers.keccak256(ethers.toUtf8Bytes(hash)));
      expect(ev.args.owner).to.equal(alice.address);
      expect(ev.args.documentId.startsWith('CL-')).to.equal(true);
    });

    it("rejects empty hash", async function () {
      await expect(registry.connect(alice).registerDocument("", "Doc", "pdf", "cid")).to.be.revertedWith("Hash cannot be empty");
    });

    it("rejects duplicate hash registration", async function () {
      const hash = "QmDup";
      await registry.connect(alice).registerDocument(hash, "Doc", "pdf", "cid");
      await expect(registry.connect(alice).registerDocument(hash, "Doc", "pdf", "cid")).to.be.revertedWith("Document already registered");
    });
  });

  describe("Verification", function () {
    it("returns exists=true for registered document and correct fields", async function () {
      const hash = "QmV1";
      await registry.connect(bob).registerDocument(hash, "BobDoc", "png", "cidB");
      const v = await registry.verifyDocument(hash);
      expect(v[0]).to.equal(true);
      expect(v[1]).to.equal(false);
      expect(v[2]).to.equal(bob.address);
      expect(v[4]).to.equal("BobDoc");
    });

    it("returns exists=false for unregistered hash", async function () {
      const v = await registry.verifyDocument("no-such-hash");
      expect(v[0]).to.equal(false);
    });

    it("isRevoked=false for active document", async function () {
      const hash = "QmV2";
      await registry.connect(alice).registerDocument(hash, "A", "pdf", "cid");
      const v = await registry.verifyDocument(hash);
      expect(v[1]).to.equal(false);
    });
  });

  describe("Revocation", function () {
    it("owner can revoke their own document", async function () {
      const hash = "QmR1";
      await registry.connect(alice).registerDocument(hash, "Doc", "pdf", "cid");
      await registry.connect(alice).revokeDocument(hash);
      const v = await registry.verifyDocument(hash);
      expect(v[1]).to.equal(true);
    });

    it("non-owner cannot revoke", async function () {
      const hash = "QmR2";
      await registry.connect(alice).registerDocument(hash, "Doc", "pdf", "cid");
      await expect(registry.connect(bob).revokeDocument(hash)).to.be.revertedWith("Only owner can revoke");
    });

    it("revoked document still exists", async function () {
      const hash = "QmR3";
      await registry.connect(alice).registerDocument(hash, "Doc", "pdf", "cid");
      await registry.connect(alice).revokeDocument(hash);
      const v = await registry.verifyDocument(hash);
      expect(v[0]).to.equal(true);
      expect(v[1]).to.equal(true);
    });
  });

  describe("Roles & Pause", function () {
    it("only owner can grant issuer role", async function () {
      await expect(registry.connect(issuer).grantIssuerRole(issuer.address)).to.be.reverted;
      await registry.connect(owner).grantIssuerRole(issuer.address);
      expect(await registry.isIssuer(issuer.address)).to.equal(true);
    });

    it("issuer can call registerOnBehalf", async function () {
      const hash = "QmOnBehalf";
      await registry.connect(owner).grantIssuerRole(issuer.address);
      await registry.connect(issuer).registerOnBehalf(hash, "OtherDoc", "pdf", "cidX", alice.address);
      const v = await registry.verifyDocument(hash);
      expect(v[0]).to.equal(true);
      expect(v[2]).to.equal(alice.address);
      expect(v[6].startsWith('CL-')).to.equal(true);
    });

    it("non-issuer cannot call registerOnBehalf", async function () {
      const hash = "QmNoIssuer";
      await expect(registry.connect(bob).registerOnBehalf(hash, "Doc", "pdf", "cid", alice.address)).to.be.revertedWith("Not an authorized issuer");
    });

    it("owner can pause contract and registration fails when paused", async function () {
      await registry.connect(owner).pause();
      await expect(registry.connect(alice).registerDocument("QmP", "Doc", "pdf", "cid")).to.be.revertedWithCustomError(registry, "EnforcedPause");
      await registry.connect(owner).unpause();
      await registry.connect(alice).registerDocument("QmP", "Doc", "pdf", "cid");
    });
  });

  describe("Queries", function () {
    it("getDocumentsByOwner returns correct array and multiple docs retrievable", async function () {
      const h1 = "H1";
      const h2 = "H2";
      await registry.connect(alice).registerDocument(h1, "One", "pdf", "c1");
      await registry.connect(alice).registerDocument(h2, "Two", "pdf", "c2");
      const arr = await registry.getDocumentsByOwner(alice.address);
      expect(arr.length).to.equal(2);
      const v1 = await registry.verifyDocument(h1);
      const v2 = await registry.verifyDocument(h2);
      expect(v1[4]).to.equal("One");
      expect(v2[4]).to.equal("Two");
    });

    it("getDocumentById returns correct document", async function () {
      const hash = "H-idtest";
      await registry.connect(bob).registerDocument(hash, "ById", "pdf", "cidId");
      const v = await registry.verifyDocument(hash);
      const docId = v[6];
      const doc = await registry.getDocumentById(docId);
      expect(doc.documentHash).to.equal(hash);
      expect(doc.documentName).to.equal("ById");
    });
  });
});
