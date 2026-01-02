const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  const MockToken = await hre.ethers.getContractFactory("MockToken");

  const tokenA = await MockToken.deploy(
    "TokenA",
    "TKA",
    hre.ethers.utils.parseEther("1000000")
  );
  await tokenA.deployed();

  const tokenB = await MockToken.deploy(
    "TokenB",
    "TKB",
    hre.ethers.utils.parseEther("1000000")
  );
  await tokenB.deployed();

  const DEX = await hre.ethers.getContractFactory("DEX");
  const dex = await DEX.deploy(tokenA.address, tokenB.address);
  await dex.deployed();

  console.log("TokenA:", tokenA.address);
  console.log("TokenB:", tokenB.address);
  console.log("DEX:", dex.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
