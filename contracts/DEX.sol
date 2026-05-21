// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract DEX is ReentrancyGuard {
    using SafeERC20 for IERC20;

    address public tokenA;
    address public tokenB;

    uint256 public reserveA;
    uint256 public reserveB;

    uint256 public totalLiquidity;

    mapping(address => uint256) public liquidity;

    event LiquidityAdded(
        address indexed provider,
        uint256 amountA,
        uint256 amountB,
        uint256 liquidityMinted
    );

    event LiquidityRemoved(
        address indexed provider,
        uint256 amountA,
        uint256 amountB,
        uint256 liquidityBurned
    );

    event Swap(
        address indexed trader,
        address indexed tokenIn,
        address indexed tokenOut,
        uint256 amountIn,
        uint256 amountOut
    );

    constructor(address _tokenA, address _tokenB) {
        require(_tokenA != address(0), "Invalid tokenA");
        require(_tokenB != address(0), "Invalid tokenB");

        tokenA = _tokenA;
        tokenB = _tokenB;
    }

    function sqrt(uint y) internal pure returns (uint z) {
        if (y > 3) {
            z = y;
            uint x = y / 2 + 1;

            while (x < z) {
                z = x;
                x = (y / x + x) / 2;
            }
        } else if (y != 0) {
            z = 1;
        }
    }

    function addLiquidity(
        uint256 amountA,
        uint256 amountB
    ) external nonReentrant returns (uint256 liquidityMinted) {
        require(amountA > 0, "amountA = 0");
        require(amountB > 0, "amountB = 0");

        IERC20(tokenA).safeTransferFrom(
            msg.sender,
            address(this),
            amountA
        );

        IERC20(tokenB).safeTransferFrom(
            msg.sender,
            address(this),
            amountB
        );

        if (totalLiquidity == 0) {
            liquidityMinted = sqrt(amountA * amountB);
        } else {
            require(
                amountA * reserveB == amountB * reserveA,
                "Ratio mismatch"
            );

            liquidityMinted =
                (amountA * totalLiquidity) /
                reserveA;
        }

        require(liquidityMinted > 0, "Insufficient liquidity");

        liquidity[msg.sender] += liquidityMinted;
        totalLiquidity += liquidityMinted;

        reserveA += amountA;
        reserveB += amountB;

        emit LiquidityAdded(
            msg.sender,
            amountA,
            amountB,
            liquidityMinted
        );
    }

    function removeLiquidity(
        uint256 liquidityAmount
    )
        external
        nonReentrant
        returns (uint256 amountA, uint256 amountB)
    {
        require(liquidityAmount > 0, "Zero liquidity");
        require(
            liquidity[msg.sender] >= liquidityAmount,
            "Not enough liquidity"
        );

        amountA =
            (liquidityAmount * reserveA) /
            totalLiquidity;

        amountB =
            (liquidityAmount * reserveB) /
            totalLiquidity;

        liquidity[msg.sender] -= liquidityAmount;
        totalLiquidity -= liquidityAmount;

        reserveA -= amountA;
        reserveB -= amountB;

        IERC20(tokenA).safeTransfer(msg.sender, amountA);
        IERC20(tokenB).safeTransfer(msg.sender, amountB);

        emit LiquidityRemoved(
            msg.sender,
            amountA,
            amountB,
            liquidityAmount
        );
    }

    function getAmountOut(
        uint256 amountIn,
        uint256 reserveIn,
        uint256 reserveOut
    ) public pure returns (uint256 amountOut) {
        require(amountIn > 0, "Invalid input");
        require(reserveIn > 0 && reserveOut > 0, "Invalid reserves");

        uint256 amountInWithFee = amountIn * 997;

        uint256 numerator =
            amountInWithFee * reserveOut;

        uint256 denominator =
            (reserveIn * 1000) + amountInWithFee;

        amountOut = numerator / denominator;
    }

    function swapAForB(
        uint256 amountAIn
    ) external nonReentrant returns (uint256 amountBOut) {
        require(amountAIn > 0, "Zero swap");

        amountBOut = getAmountOut(
            amountAIn,
            reserveA,
            reserveB
        );

        IERC20(tokenA).safeTransferFrom(
            msg.sender,
            address(this),
            amountAIn
        );

        IERC20(tokenB).safeTransfer(
            msg.sender,
            amountBOut
        );

        reserveA += amountAIn;
        reserveB -= amountBOut;

        emit Swap(
            msg.sender,
            tokenA,
            tokenB,
            amountAIn,
            amountBOut
        );
    }

    function swapBForA(
        uint256 amountBIn
    ) external nonReentrant returns (uint256 amountAOut) {
        require(amountBIn > 0, "Zero swap");

        amountAOut = getAmountOut(
            amountBIn,
            reserveB,
            reserveA
        );

        IERC20(tokenB).safeTransferFrom(
            msg.sender,
            address(this),
            amountBIn
        );

        IERC20(tokenA).safeTransfer(
            msg.sender,
            amountAOut
        );

        reserveB += amountBIn;
        reserveA -= amountAOut;

        emit Swap(
            msg.sender,
            tokenB,
            tokenA,
            amountBIn,
            amountAOut
        );
    }

    function getPrice()
        external
        view
        returns (uint256 price)
    {
        require(reserveA > 0, "No liquidity");

        price = (reserveB * 1e18) / reserveA;
    }

    function getReserves()
        external
        view
        returns (uint256, uint256)
    {
        return (reserveA, reserveB);
    }
}