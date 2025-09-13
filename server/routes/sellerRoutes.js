    // server/routes/sellerRoutes.js

    const express = require('express');
    const router = express.Router();
    const { protect } = require('../middleware/authMiddleware'); // For authentication
    const { authorize } = require('../middleware/roleMiddleware'); // For role-based authorization
    const SellerAgreement = require('../models/SellerAgreement'); // Import SellerAgreement model
    const User = require('../models/User'); // Import User model

    /**
     * @desc Check if a seller has agreed to terms
     * @route GET /api/sellers/:userId/agreement-status
     * @access Private (Seller only)
     */
    router.get('/:userId/agreement-status', protect, authorize(['seller']), async (req, res) => {
      try {
        // Ensure the authenticated user is the one whose agreement status is being checked
        if (req.user.id !== req.params.userId && req.user.role !== 'admin') {
          return res.status(403).json({ message: 'Not authorized to check this agreement status.' });
        }

        const agreement = await SellerAgreement.findOne({ userId: req.params.userId });

        if (agreement && agreement.agreed) {
          res.status(200).json({ hasAgreed: true, message: 'Seller has agreed to terms.' });
        } else {
          res.status(200).json({ hasAgreed: false, message: 'Seller has not agreed to terms.' });
        }
      } catch (error) {
        console.error('Error checking seller agreement status:', error);
        res.status(500).json({ message: 'Server error checking agreement status.' });
      }
    });

    /**
     * @desc Record that a seller has agreed to terms
     * @route POST /api/sellers/:userId/agree-to-terms
     * @access Private (Seller only)
     */
    router.post('/:userId/agree-to-terms', protect, authorize(['seller']), async (req, res) => {
      try {
        // Ensure the authenticated user is the one agreeing to terms
        if (req.user.id !== req.params.userId) {
          return res.status(403).json({ message: 'Not authorized to agree to terms for this user.' });
        }

        // Find existing agreement or create a new one
        let agreement = await SellerAgreement.findOne({ userId: req.user.id });

        if (agreement) {
          if (agreement.agreed) {
            return res.status(400).json({ message: 'You have already agreed to the terms.' });
          }
          // Update existing agreement
          agreement.agreed = true;
          agreement.agreedAt = new Date();
          // You might update termsVersion here if you have versioning
        } else {
          // Create new agreement
          agreement = new SellerAgreement({
            userId: req.user.id,
            agreed: true,
            agreedAt: new Date(),
            // termsVersion: '1.0', // Set initial version
          });
        }

        await agreement.save();

        res.status(200).json({ message: 'Successfully agreed to seller terms and conditions.' });
      } catch (error) {
        console.error('Error agreeing to seller terms:', error);
        res.status(500).json({ message: 'Server error agreeing to terms.' });
      }
    });

    module.exports = router;
    