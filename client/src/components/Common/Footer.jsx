// client/src/components/Common/Footer.jsx

import React from 'react';
import {
  Box,
  Typography,
  Link,
  Container,
  Stack,
  IconButton,
  useTheme,
} from '@mui/material';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import InstagramIcon from '@mui/icons-material/Instagram';
import LinkedInIcon from '@mui/icons-material/LinkedIn';

/**
 * Footer component for the CRESKART website.
 * Displays copyright information, quick links, and social media icons.
 * Uses Material-UI for styling and responsiveness.
 */
const Footer = () => {
  const theme = useTheme(); // Access the Material-UI theme for consistent styling

  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: theme.palette.primary.dark, // Dark primary color for the footer background
        color: theme.palette.primary.contrastText, // White text color for contrast
        py: theme.spacing(4), // Vertical padding
        mt: 'auto', // Pushes the footer to the bottom of the page
        borderTop: `1px solid ${theme.palette.divider}`, // Subtle top border
        borderRadius: `${theme.shape.borderRadius}px ${theme.shape.borderRadius}px 0 0`, // Rounded top corners
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column', md: 'row' }} // Stack vertically on small screens, horizontally on medium and up
          justifyContent="space-between"
          alignItems="center"
          spacing={{ xs: 3, md: 2 }} // Spacing between items
        >
          {/* Copyright Information */}
          <Typography variant="body2" color="inherit">
            &copy; {new Date().getFullYear()} CRESKART. All rights reserved.
          </Typography>

          {/* Quick Links */}
          <Box>
            <Stack direction="row" spacing={2} justifyContent="center">
              <Link href="#" color="inherit" underline="hover" variant="body2">
                About Us
              </Link>
              <Link href="#" color="inherit" underline="hover" variant="body2">
                Contact
              </Link>
              <Link href="#" color="inherit" underline="hover" variant="body2">
                Privacy Policy
              </Link>
              <Link href="#" color="inherit" underline="hover" variant="body2">
                Terms of Service
              </Link>
            </Stack>
          </Box>

          {/* Social Media Icons */}
          <Box>
            <Stack direction="row" spacing={1} justifyContent="center">
              <IconButton
                aria-label="Facebook"
                color="inherit"
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                <FacebookIcon />
              </IconButton>
              <IconButton
                aria-label="Twitter"
                color="inherit"
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                <TwitterIcon />
              </IconButton>
              <IconButton
                aria-label="Instagram"
                color="inherit"
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon />
              </IconButton>
              <IconButton
                aria-label="LinkedIn"
                color="inherit"
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                <LinkedInIcon />
              </IconButton>
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

export default Footer;
