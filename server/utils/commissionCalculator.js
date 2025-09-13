// server/utils/commissionCalculator.js

/**
 * Calculates the commission amount for CRESKART and the net payout for the seller.
 * CRESKART takes a 10% commission.
 *
 * @param {number} grossAmount - The total sale amount of the product(s).
 * @returns {{commissionAmount: number, netPayoutAmount: number}} An object containing the calculated commission and net payout.
 */
const calculateCommission = (grossAmount) => {
  const commissionRate = 0.10; // 10% commission
  const commissionAmount = grossAmount * commissionRate;
  const netPayoutAmount = grossAmount - commissionAmount;

  return {
    commissionAmount: parseFloat(commissionAmount.toFixed(2)), // Ensure 2 decimal places
    netPayoutAmount: parseFloat(netPayoutAmount.toFixed(2)),   // Ensure 2 decimal places
  };
};

module.exports = { calculateCommission };
