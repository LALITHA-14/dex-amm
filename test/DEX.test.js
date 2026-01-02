const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DEX AMM", function () {
  let tokenA, tokenB, dex, owner;

  beforeEach(async function () {
    [owner] = await ethers.getSigners();

    const MockToken = await ethers.getContractFactory("MockToken");

    tokenA = await MockToken.deploy(
      "TokenA",
      "TKA",
      ethers.utils.parseEther("1000")
    );
    await tokenA.deployed();

    tokenB = await MockToken.deploy(
      "TokenB",
      "TKB",
      ethers.utils.parseEther("1000")
    );
    await tokenB.deployed();

    const DEX = await ethers.getContractFactory("DEX");
    dex = await DEX.deploy(tokenA.address, tokenB.address);
    await dex.deployed();

    await tokenA.approve(dex.address, ethers.utils.parseEther("500"));
    await tokenB.approve(dex.address, ethers.utils.parseEther("500"));
  });

  it("should add liquidity", async function () {
    const amountA = ethers.utils.parseEther("100");
    const amountB = ethers.utils.parseEther("100");

    await dex.addLiquidity(amountA, amountB);

    const reserveA = await dex.reserveA();
    const reserveB = await dex.reserveB();

    expect(reserveA.eq(amountA)).to.equal(true);
    expect(reserveB.eq(amountB)).to.equal(true);
  });

  it("should swap token A for token B", async function () {
    await dex.addLiquidity(
      ethers.utils.parseEther("100"),
      ethers.utils.parseEther("100")
    );

    await tokenA.approve(dex.address, ethers.utils.parseEther("10"));
    await dex.swapAforB(ethers.utils.parseEther("10"));

    const reserveA = await dex.reserveA();

    // reserveA should increase after swap
    expect(
      reserveA.gt(ethers.utils.parseEther("100"))
    ).to.equal(true);
  });
});
