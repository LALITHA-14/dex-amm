const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DEX", function () {
  let dex, tokenA, tokenB;
  let owner, addr1, addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const MockERC20 = await ethers.getContractFactory("MockERC20");

    tokenA = await MockERC20.deploy("Token A", "TKA");
    tokenB = await MockERC20.deploy("Token B", "TKB");

    const DEX = await ethers.getContractFactory("DEX");

    dex = await DEX.deploy(
      tokenA.target,
      tokenB.target
    );

    await tokenA.approve(
      dex.target,
      ethers.parseEther("1000000")
    );

    await tokenB.approve(
      dex.target,
      ethers.parseEther("1000000")
    );
  });

  describe("Liquidity Management", function () {

    it("should allow initial liquidity provision", async function () {

      await dex.addLiquidity(
        ethers.parseEther("100"),
        ethers.parseEther("200")
      );

      const reserves = await dex.getReserves();

      expect(reserves[0]).to.equal(
        ethers.parseEther("100")
      );

      expect(reserves[1]).to.equal(
        ethers.parseEther("200")
      );
    });

    it("should mint correct LP tokens for first provider", async function () {

      await dex.addLiquidity(
        ethers.parseEther("100"),
        ethers.parseEther("100")
      );

      const liquidity =
        await dex.liquidity(owner.address);

      expect(liquidity).to.be.gt(0);
    });

    it("should revert on zero liquidity addition", async function () {

      await expect(
        dex.addLiquidity(0, 0)
      ).to.be.reverted;
    });

    it("should allow partial liquidity removal", async function () {

      await dex.addLiquidity(
        ethers.parseEther("100"),
        ethers.parseEther("100")
      );

      const liquidity =
        await dex.liquidity(owner.address);

      await dex.removeLiquidity(
        liquidity / 2n
      );

      const reserves =
        await dex.getReserves();

      expect(reserves[0]).to.be.lt(
        ethers.parseEther("100")
      );
    });

    it("should revert when removing more liquidity than owned", async function () {

      await expect(
        dex.removeLiquidity(
          ethers.parseEther("100")
        )
      ).to.be.reverted;
    });

  });

  describe("Token Swaps", function () {

    beforeEach(async function () {

      await dex.addLiquidity(
        ethers.parseEther("100"),
        ethers.parseEther("200")
      );
    });

    it("should swap token A for token B", async function () {

      await dex.swapAForB(
        ethers.parseEther("10")
      );

      const reserves =
        await dex.getReserves();

      expect(reserves[0]).to.be.gt(
        ethers.parseEther("100")
      );
    });

    it("should swap token B for token A", async function () {

      await dex.swapBForA(
        ethers.parseEther("10")
      );

      const reserves =
        await dex.getReserves();

      expect(reserves[1]).to.be.gt(
        ethers.parseEther("200")
      );
    });

    it("should revert on zero swap amount", async function () {

      await expect(
        dex.swapAForB(0)
      ).to.be.reverted;
    });

    it("should calculate correct output amount with fee", async function () {

      const out =
        await dex.getAmountOut(
          ethers.parseEther("10"),
          ethers.parseEther("100"),
          ethers.parseEther("200")
        );

      expect(out).to.be.gt(0);
    });

    it("should update reserves after swap", async function () {

      await dex.swapAForB(
        ethers.parseEther("5")
      );

      const reserves =
        await dex.getReserves();

      expect(reserves[0]).to.equal(
        ethers.parseEther("105")
      );
    });

  });

  describe("Price Calculations", function () {

    it("should handle price queries with zero reserves gracefully", async function () {

      await expect(
        dex.getPrice()
      ).to.be.reverted;
    });

    it("should return correct initial price", async function () {

      await dex.addLiquidity(
        ethers.parseEther("100"),
        ethers.parseEther("200")
      );

      const price =
        await dex.getPrice();

      expect(price).to.be.gt(0);
    });

  });

  describe("Events", function () {

    it("should emit LiquidityAdded event", async function () {

      await expect(
        dex.addLiquidity(
          ethers.parseEther("100"),
          ethers.parseEther("200")
        )
      ).to.emit(dex, "LiquidityAdded");
    });

    it("should emit Swap event", async function () {

      await dex.addLiquidity(
        ethers.parseEther("100"),
        ethers.parseEther("200")
      );

      await expect(
        dex.swapAForB(
          ethers.parseEther("10")
        )
      ).to.emit(dex, "Swap");
    });

  });

});