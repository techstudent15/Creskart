        // client/src/pages/About/AboutPage.jsx

        import React from 'react';
        import { Box, Typography, Container, Paper, useTheme } from '@mui/material';

        /**
         * AboutPage component displays information about the CRESKART platform.
         * It includes details about its vision, mission, and benefits.
         */
        const AboutPage = () => {
          const theme = useTheme();

          return (
            <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
              <Paper elevation={3} sx={{ p: 4, borderRadius: theme.shape.borderRadius, backgroundColor: theme.palette.background.paper }}>
                <Typography variant="h4" component="h1" gutterBottom sx={{ color: theme.palette.text.primary, fontWeight: 'bold', textAlign: 'center', mb: 3 }}>
                  About CresKart
                </Typography>

                <Typography variant="body1" paragraph sx={{ color: theme.palette.text.secondary }}>
                  Welcome to CresKart – Crescent's Official Student Marketplace!
                </Typography>
                <Typography variant="body1" paragraph sx={{ color: theme.palette.text.secondary }}>
                  CresKart is a campus-powered platform created exclusively for the students of B.S. Abdur Rahman Crescent Institute of Science and Technology. Whether you're looking to buy study materials, gadgets, accessories, or want to sell unused items, CresKart makes peer-to-peer trading simple, safe, and student-friendly.
                </Typography>
                <Typography variant="body1" paragraph sx={{ color: theme.palette.text.secondary }}>
                  This platform was envisioned by the E-Commerce and Web Operations Team to empower Crescent students with a smarter way to manage their campus needs—while promoting sustainability, affordability, and collaboration within the student community.
                </Typography>

                <Box sx={{ mt: 4, mb: 3 }}>
                  <Typography variant="h5" component="h2" gutterBottom sx={{ color: theme.palette.secondary.main, fontWeight: 'bold' }}>
                    Why CresKart?
                  </Typography>
                  <Typography variant="body1" paragraph sx={{ color: theme.palette.text.secondary }}>
                    <ul>
                      <li><strong>🛍️ Buy and Sell with Ease</strong> – Post your products or find what you need with just a few clicks.</li>
                      <li><strong>💸 Save Money, Make Money</strong> – Students can earn by selling unused items or new items and save by buying affordably.</li>
                      <li><strong>🌱 Smart Student Choices</strong> – Discover budget-friendly, quality items that suit student needs—without compromising on convenience.</li>
                      <li><strong>🧑‍🤝‍🧑 Built by Students, for Students</strong> – Every feature is designed with the needs of Crescent students in mind.</li>
                    </ul>
                  </Typography>
                </Box>

                <Box sx={{ mt: 4, mb: 3 }}>
                  <Typography variant="h5" component="h2" gutterBottom sx={{ color: theme.palette.secondary.main, fontWeight: 'bold' }}>
                    Our Vision
                  </Typography>
                  <Typography variant="body1" paragraph sx={{ color: theme.palette.text.secondary }}>
                    To become the go-to platform for student-to-student commerce within Crescent, fostering a circular economy and strengthening campus connections.
                  </Typography>
                </Box>

                <Box sx={{ mt: 4 }}>
                  <Typography variant="h5" component="h2" gutterBottom sx={{ color: theme.palette.secondary.main, fontWeight: 'bold' }}>
                    Our Mission
                  </Typography>
                  <Typography variant="body1" paragraph sx={{ color: theme.palette.text.secondary }}>
                    <ul>
                      <li>To simplify campus trade</li>
                      <li>To promote student entrepreneurship</li>
                      <li>To ensure a trusted and secure environment for all users</li>
                    </ul>
                  </Typography>
                </Box>
              </Paper>
            </Container>
          );
        };

        export default AboutPage;
        