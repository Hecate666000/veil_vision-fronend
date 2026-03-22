// src/pages/HomePage.js
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Button,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Box,
    Alert,
    Snackbar,
    TextField,
    Modal,
    IconButton,
    CardMedia,
    Menu,
    MenuItem,
    Fab
} from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import SecurityIcon from '@mui/icons-material/Security';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CloseIcon from '@mui/icons-material/Close';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import AddIcon from '@mui/icons-material/Add';
import EncodeIcon from '@mui/icons-material/TextFields';
import DecodeIcon from '@mui/icons-material/Visibility';
import { useNavigate as useNavigateRouter } from 'react-router-dom';
import LoginPage from './LoginPage';
import SignUpPage from './SignUpPage';
import VerifyCodePage from './VerifyCodePage';
import { useAuth } from '../context/AuthContext';

function HomePage() {
    const { user, logout } = useAuth();
    const navigate = useNavigateRouter();

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });
    const [loginModalOpen, setLoginModalOpen] = useState(false);
    const [signupModalOpen, setSignupModalOpen] = useState(false);
    const [verifyModalOpen, setVerifyModalOpen] = useState(false);
    const [verifyEmail, setVerifyEmail] = useState('');
    const [backgroundPosition, setBackgroundPosition] = useState({ x: 0, y: 0 });
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [userInitial, setUserInitial] = useState('');
    const animationRef = useRef(null);

    // Set user initial when user changes
    useEffect(() => {
        if (user && user.userName) {
            setUserInitial(user.userName.charAt(0).toUpperCase());
        }
    }, [user]);

    // User profile menu
    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = async () => {
        await logout();
        handleMenuClose();
        setSnackbar({
            open: true,
            message: 'Logged out successfully!',
            severity: 'success'
        });
    };

    // Handle Profile navigation
    const handleProfile = () => {
        handleMenuClose();
        navigate('/profile');
    };

    const handleDashboard = () => {
        handleMenuClose();
        setSnackbar({
            open: true,
            message: 'Dashboard coming soon!',
            severity: 'info'
        });
    };

    // Handle Encode button click
    const handleEncodeClick = () => {
        if (!user) {
            setSnackbar({
                open: true,
                message: 'Please sign in to encode messages',
                severity: 'warning'
            });
            handleOpenLoginModal();
            return;
        }
        navigate('/encode');
    };

    // Handle Decode button click
    const handleDecodeClick = () => {
        if (!user) {
            setSnackbar({
                open: true,
                message: 'Please sign in to decode messages',
                severity: 'warning'
            });
            handleOpenLoginModal();
            return;
        }
        navigate('/decode');
    };

    // Handle About Us button click
    const handleAboutClick = () => {
        navigate('/about');
    };

    // Background animation
    useEffect(() => {
        const handleMouseMove = (e) => {
            const x = e.clientX / window.innerWidth;
            const y = e.clientY / window.innerHeight;
            setBackgroundPosition({ x, y });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    const handleOpenLoginModal = () => {
        setLoginModalOpen(true);
    };

    const handleCloseLoginModal = () => {
        setLoginModalOpen(false);
    };

    const handleOpenSignupModal = () => {
        setSignupModalOpen(true);
    };

    const handleCloseSignupModal = () => {
        setSignupModalOpen(false);
    };

    const handleOpenVerifyModal = (email = '') => {
        setVerifyEmail(email);
        setVerifyModalOpen(true);
    };

    const handleCloseVerifyModal = () => {
        setVerifyModalOpen(false);
        setVerifyEmail('');
    };

    const handleSwitchToSignup = () => {
        handleCloseLoginModal();
        setTimeout(() => {
            handleOpenSignupModal();
        }, 300);
    };

    const handleSwitchToLogin = () => {
        handleCloseSignupModal();
        setTimeout(() => {
            handleOpenLoginModal();
        }, 300);
    };

    const handleSwitchToVerify = (email) => {
        handleCloseSignupModal();
        setTimeout(() => {
            handleOpenVerifyModal(email);
        }, 300);
    };

    const handleSignupSuccess = (email) => {
        handleCloseSignupModal();
        setTimeout(() => {
            handleOpenVerifyModal(email);
        }, 300);
    };

    // Handle navigation to sections
    const handleScrollToSection = (sectionId) => {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div style={{
            position: 'relative',
            minHeight: '100vh',
            backgroundColor: '#0A0A0A',
            color: '#FFFFFF',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            overflow: 'hidden'
        }}>
            {/* Animated Background */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                background: `
                    radial-gradient(
                        circle at ${backgroundPosition.x * 100}% ${backgroundPosition.y * 100}%,
                        rgba(0, 150, 136, 0.15) 0%,
                        transparent 50%
                    ),
                    radial-gradient(
                        circle at ${100 - backgroundPosition.x * 100}% ${100 - backgroundPosition.y * 100}%,
                        rgba(76, 175, 80, 0.15) 0%,
                        transparent 50%
                    ),
                    #0A0A0A
                `,
                transition: 'background 0.3s ease-out'
            }} />

            {/* Floating particles */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                pointerEvents: 'none',
                opacity: 1,
                transition: 'opacity 0.5s ease-out'
            }}>
                {[...Array(15)].map((_, i) => (
                    <div
                        key={i}
                        style={{
                            position: 'absolute',
                            width: '2px',
                            height: '2px',
                            background: `rgba(0, 150, 136, 0.5)`,
                            borderRadius: '50%',
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animation: `float 15s infinite ${i * 0.5}s ease-in-out`,
                            boxShadow: `0 0 20px rgba(0, 150, 136, 0.5)`
                        }}
                    />
                ))}
            </div>

            {/* CSS for animations */}
            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0) translateX(0); }
                    25% { transform: translateY(-20px) translateX(10px); }
                    50% { transform: translateY(-40px) translateX(-10px); }
                    75% { transform: translateY(-20px) translateX(10px); }
                }
                
                @keyframes pulse {
                    0%, 100% { opacity: 0.5; transform: scale(1); }
                    50% { opacity: 0.8; transform: scale(1.1); }
                }
                
                @keyframes gradient {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                
                @keyframes secure {
                    0% { transform: rotate(0deg) scale(1); }
                    25% { transform: rotate(90deg) scale(1.1); }
                    50% { transform: rotate(180deg) scale(1); }
                    75% { transform: rotate(270deg) scale(1.1); }
                    100% { transform: rotate(360deg) scale(1); }
                }
            `}</style>

            {/* Header */}
            <header style={{
                position: 'sticky',
                top: 0,
                zIndex: 1000,
                backgroundColor: 'rgba(10, 10, 10, 0.95)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
                <nav style={{ padding: '0 24px' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        height: '80px',
                        maxWidth: '1280px',
                        margin: '0 auto'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                animation: 'pulse 3s infinite',
                                cursor: 'pointer'
                            }}
                                 onClick={() => navigate('/')}
                            >
                                <LockIcon sx={{ color: 'white', fontSize: 24 }} />
                            </div>
                            <Typography variant="h6" sx={{
                                fontWeight: 700,
                                background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                cursor: 'pointer'
                            }}
                                        onClick={() => navigate('/')}
                            >
                                VeilVision
                            </Typography>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                            <Button
                                color="inherit"
                                sx={{ fontWeight: 500, fontSize: '16px', color: '#FFFFFF' }}
                                onClick={handleAboutClick}
                            >
                                About Us
                            </Button>
                            <Button
                                color="inherit"
                                sx={{ fontWeight: 500, fontSize: '16px', color: '#FFFFFF' }}
                                onClick={() => handleScrollToSection('how-it-works')}
                            >
                                How It Works
                            </Button>
                            <Button
                                color="inherit"
                                sx={{
                                    fontWeight: 500,
                                    fontSize: '16px',
                                    color: '#FFFFFF',
                                    '&:hover': {
                                        color: '#4CAF50'
                                    }
                                }}
                                onClick={handleEncodeClick}
                            >
                                Encode
                            </Button>
                            <Button
                                color="inherit"
                                sx={{
                                    fontWeight: 500,
                                    fontSize: '16px',
                                    color: '#FFFFFF',
                                    '&:hover': {
                                        color: '#4CAF50'
                                    }
                                }}
                                onClick={handleDecodeClick}
                            >
                                Decode
                            </Button>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            {user ? (
                                <>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Typography sx={{
                                            color: '#FFFFFF',
                                            fontWeight: 500,
                                            fontSize: '14px',
                                            display: { xs: 'none', md: 'block' }
                                        }}>
                                            Welcome back,
                                        </Typography>
                                        <IconButton
                                            onClick={handleMenuOpen}
                                            sx={{
                                                color: '#FFFFFF',
                                                background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                                '&:hover': {
                                                    background: 'linear-gradient(135deg, #008577 0%, #45a049 100%)',
                                                    transform: 'scale(1.05)'
                                                },
                                                transition: 'all 0.3s ease'
                                            }}
                                        >
                                            {userInitial ? (
                                                <Typography sx={{ fontWeight: 600, fontSize: '16px' }}>
                                                    {userInitial}
                                                </Typography>
                                            ) : (
                                                <AccountCircleIcon />
                                            )}
                                        </IconButton>
                                    </Box>
                                    <Menu
                                        anchorEl={anchorEl}
                                        open={Boolean(anchorEl)}
                                        onClose={handleMenuClose}
                                        sx={{
                                            '& .MuiPaper-root': {
                                                backgroundColor: '#121212',
                                                color: '#FFFFFF',
                                                border: '1px solid #242424',
                                                marginTop: '8px',
                                                minWidth: '200px'
                                            }
                                        }}
                                    >
                                        <MenuItem onClick={handleDashboard}>
                                            <SecurityIcon sx={{ mr: 2, fontSize: '20px' }} />
                                            Dashboard
                                        </MenuItem>
                                        <MenuItem onClick={handleEncodeClick}>
                                            <EncodeIcon sx={{ mr: 2, fontSize: '20px' }} />
                                            Encode Message
                                        </MenuItem>
                                        <MenuItem onClick={handleDecodeClick}>
                                            <DecodeIcon sx={{ mr: 2, fontSize: '20px' }} />
                                            Decode Message
                                        </MenuItem>
                                        <MenuItem onClick={handleProfile}>
                                            <PersonIcon sx={{ mr: 2, fontSize: '20px' }} />
                                            Profile
                                        </MenuItem>
                                        <MenuItem onClick={handleLogout}>
                                            <LogoutIcon sx={{ mr: 2, fontSize: '20px' }} />
                                            Logout
                                        </MenuItem>
                                    </Menu>
                                </>
                            ) : (
                                <>
                                    <Button
                                        sx={{
                                            fontWeight: 500,
                                            fontSize: '16px',
                                            color: '#FFFFFF',
                                            '&:hover': {
                                                backgroundColor: 'rgba(255, 255, 255, 0.1)'
                                            }
                                        }}
                                        onClick={handleOpenLoginModal}
                                    >
                                        Sign In
                                    </Button>
                                    <Button
                                        variant="contained"
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: '16px',
                                            padding: '12px 24px',
                                            borderRadius: '12px',
                                            background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #008577 0%, #45a049 100%)',
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 8px 25px rgba(0, 150, 136, 0.4)'
                                            },
                                            transition: 'all 0.3s ease'
                                        }}
                                        onClick={handleOpenSignupModal}
                                    >
                                        Get Started
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </nav>
            </header>

            {/* Main Content */}
            <main style={{ position: 'relative', zIndex: 1 }}>
                {/* Hero Section */}
                <section style={{ position: 'relative', zIndex: 1, padding: '120px 0 40px' }}>
                    <Container maxWidth="lg">
                        <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
                            <Typography variant="h1" sx={{
                                fontSize: { xs: '48px', md: '64px' },
                                fontWeight: 800,
                                lineHeight: 1.1,
                                marginBottom: '24px',
                                background: 'linear-gradient(135deg, #009688, #4CAF50, #009688)',
                                backgroundSize: '200% 200%',
                                animation: 'gradient 3s ease infinite',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>
                                {user ? `Welcome back, ${user.userName}!` : 'Hide Messages in Images Securely'}
                            </Typography>

                            <Typography variant="h6" sx={{
                                fontSize: { xs: '18px', md: '24px' },
                                fontWeight: 400,
                                color: 'rgba(255, 255, 255, 0.8)',
                                marginBottom: '40px',
                                lineHeight: 1.5
                            }}>
                                Advanced steganography system for hiding and extracting text messages within images.
                                Your secrets stay invisible to everyone except those with the key.
                            </Typography>

                            {/* Security Indicator */}
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '16px',
                                marginBottom: '40px',
                                padding: '16px 32px',
                                background: 'rgba(0, 150, 136, 0.1)',
                                borderRadius: '20px',
                                border: '1px solid rgba(0, 150, 136, 0.3)',
                                maxWidth: '500px',
                                margin: '0 auto 40px'
                            }}>
                                <SecurityIcon sx={{
                                    color: '#4CAF50',
                                    fontSize: 32,
                                    animation: 'secure 4s infinite linear'
                                }} />
                                <Typography sx={{
                                    fontSize: '18px',
                                    fontWeight: 500,
                                    color: '#4CAF50'
                                }}>
                                    Encrypted Data • No Visual Difference • Easy Sharing
                                </Typography>
                            </Box>

                            {/* Action Buttons */}
                            <Box sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                gap: '20px',
                                flexWrap: 'wrap',
                                marginTop: '40px'
                            }}>
                                <Button
                                    variant="contained"
                                    onClick={user ? handleEncodeClick : handleOpenLoginModal}
                                    startIcon={<EncodeIcon />}
                                    sx={{
                                        padding: '16px 32px',
                                        borderRadius: '12px',
                                        background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #008577 0%, #45a049 100%)',
                                            transform: 'translateY(-2px)',
                                            boxShadow: '0 8px 25px rgba(0, 150, 136, 0.4)'
                                        },
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    {user ? 'Start Encoding' : 'Sign In to Encode'}
                                </Button>

                                <Button
                                    variant="outlined"
                                    onClick={handleDecodeClick}
                                    startIcon={<DecodeIcon />}
                                    sx={{
                                        padding: '16px 32px',
                                        borderRadius: '12px',
                                        borderColor: '#4CAF50',
                                        color: '#4CAF50',
                                        '&:hover': {
                                            borderColor: '#45a049',
                                            backgroundColor: 'rgba(76, 175, 80, 0.1)',
                                            transform: 'translateY(-2px)'
                                        },
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    Try Decoding
                                </Button>
                            </Box>

                            {!user && (
                                <Typography variant="body2" sx={{
                                    color: 'rgba(255, 255, 255, 0.7)',
                                    textAlign: 'center',
                                    mt: 3
                                }}>
                                    Sign up to start hiding your secret messages in images
                                </Typography>
                            )}
                        </div>
                    </Container>
                </section>

                {/* Demo Examples Section */}
                <section style={{
                    position: 'relative',
                    zIndex: 1,
                    padding: '40px 0 120px'
                }}>
                    <Container maxWidth="xl">
                        <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h3" sx={{
                                fontSize: { xs: '32px', md: '48px' },
                                fontWeight: 700,
                                marginBottom: '16px',
                                background: 'linear-gradient(135deg, #FFFFFF 0%, rgba(255, 255, 255, 0.8) 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>
                                Steganography in Action
                            </Typography>
                            <Typography variant="subtitle1" sx={{
                                fontSize: '18px',
                                color: 'rgba(255, 255, 255, 0.7)',
                                marginBottom: '60px',
                                maxWidth: '600px',
                                margin: '0 auto 60px'
                            }}>
                                See how messages can be hidden within images without any visible changes
                            </Typography>

                            <Box sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                gap: { xs: '20px', md: '40px' },
                                flexWrap: 'wrap',
                                maxWidth: '1200px',
                                margin: '0 auto'
                            }}>
                                {/* Original Image */}
                                <Box sx={{
                                    transform: 'rotate(-3deg)',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        transform: 'rotate(-3deg) translateY(-10px)',
                                        boxShadow: '0 20px 40px rgba(0, 150, 136, 0.4)'
                                    },
                                    width: { xs: '280px', md: '320px' },
                                    height: { xs: '200px', md: '220px' }
                                }}>
                                    <Card sx={{
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        backdropFilter: 'blur(10px)',
                                        borderRadius: '20px',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
                                        height: '100%',
                                        overflow: 'hidden',
                                        position: 'relative'
                                    }}>
                                        <CardMedia
                                            component="img"
                                            image="/images/stegano-original.png"
                                            alt="Original Image"
                                            sx={{
                                                height: '100%',
                                                width: '100%',
                                                objectFit: 'cover',
                                                objectPosition: 'center'
                                            }}
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://images.unsplash.com/photo-1541963463532-d68292c34b19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
                                            }}
                                        />
                                        <Box sx={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            background: 'rgba(0, 0, 0, 0.7)',
                                            color: 'white',
                                            padding: '8px',
                                            fontSize: '14px',
                                            fontWeight: 'bold',
                                            textAlign: 'center'
                                        }}>
                                            Original Image
                                        </Box>
                                    </Card>
                                </Box>

                                {/* Encoded Image */}
                                <Box sx={{
                                    transform: 'translateY(-20px)',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        transform: 'translateY(-30px)',
                                        boxShadow: '0 25px 50px rgba(0, 150, 136, 0.5)'
                                    },
                                    width: { xs: '300px', md: '350px' },
                                    height: { xs: '220px', md: '250px' },
                                    position: 'relative'
                                }}>
                                    <Card sx={{
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        backdropFilter: 'blur(10px)',
                                        borderRadius: '20px',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        boxShadow: '0 15px 40px rgba(0, 0, 0, 0.3)',
                                        height: '100%',
                                        overflow: 'hidden'
                                    }}>
                                        <CardMedia
                                            component="img"
                                            image="/images/stegano-encoded.png"
                                            alt="Encoded Image"
                                            sx={{
                                                height: '100%',
                                                width: '100%',
                                                objectFit: 'cover',
                                                objectPosition: 'center'
                                            }}
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://images.unsplash.com/photo-1541963463532-d68292c34b19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
                                            }}
                                        />
                                    </Card>
                                    <Box sx={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        background: 'rgba(0, 150, 136, 0.8)',
                                        color: 'white',
                                        padding: '8px',
                                        fontSize: '14px',
                                        fontWeight: 'bold',
                                        textAlign: 'center'
                                    }}>
                                        Contains Hidden Message
                                    </Box>
                                    <Box sx={{
                                        position: 'absolute',
                                        bottom: '10px',
                                        right: '10px',
                                        background: 'rgba(0, 0, 0, 0.7)',
                                        borderRadius: '50%',
                                        width: '40px',
                                        height: '40px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        animation: 'pulse 2s infinite'
                                    }}>
                                        <LockIcon sx={{ color: '#4CAF50', fontSize: 20 }} />
                                    </Box>
                                </Box>

                                {/* Decoded Message */}
                                <Box sx={{
                                    transform: 'rotate(3deg)',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        transform: 'rotate(3deg) translateY(-10px)',
                                        boxShadow: '0 20px 40px rgba(0, 150, 136, 0.4)'
                                    },
                                    width: { xs: '280px', md: '320px' },
                                    height: { xs: '200px', md: '220px' }
                                }}>
                                    <Card sx={{
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        backdropFilter: 'blur(10px)',
                                        borderRadius: '20px',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
                                        height: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexDirection: 'column',
                                        padding: '24px'
                                    }}>
                                        <Box sx={{
                                            width: '60px',
                                            height: '60px',
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            marginBottom: '16px'
                                        }}>
                                            <VisibilityOffIcon sx={{ color: 'white', fontSize: 30 }} />
                                        </Box>
                                        <Typography sx={{
                                            color: '#FFFFFF',
                                            fontSize: '16px',
                                            fontWeight: 500,
                                            textAlign: 'center',
                                            fontStyle: 'italic',
                                            borderLeft: '3px solid #4CAF50',
                                            paddingLeft: '12px'
                                        }}>
                                            "Meet me at the usual place tomorrow at 3 PM"
                                        </Typography>
                                        <Typography sx={{
                                            color: 'rgba(255, 255, 255, 0.6)',
                                            fontSize: '14px',
                                            marginTop: '16px'
                                        }}>
                                            Hidden message extracted
                                        </Typography>
                                    </Card>
                                </Box>
                            </Box>
                        </Box>
                    </Container>
                </section>

                {/* How It Works Section */}
                <section id="how-it-works" style={{
                    position: 'relative',
                    zIndex: 1,
                    padding: '120px 0',
                    background: 'rgba(255, 255, 255, 0.02)',
                    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
                }}>
                    <Container maxWidth="lg">
                        <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h3" sx={{
                                fontSize: { xs: '36px', md: '48px' },
                                fontWeight: 700,
                                marginBottom: '16px',
                                background: 'linear-gradient(135deg, #FFFFFF 0%, rgba(255, 255, 255, 0.8) 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>
                                How Steganography Works
                            </Typography>
                            <Typography variant="subtitle1" sx={{
                                fontSize: '20px',
                                color: 'rgba(255, 255, 255, 0.7)',
                                marginBottom: '60px',
                                maxWidth: '600px',
                                margin: '0 auto 60px'
                            }}>
                                Hide and reveal messages in 3 simple, secure steps
                            </Typography>

                            {/* Steps Grid */}
                            <Grid container spacing={4} sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'flex-start'
                            }}>
                                {/* Step 1 */}
                                <Grid item xs={12} md={4} sx={{
                                    display: 'flex',
                                    justifyContent: 'center'
                                }}>
                                    <Box sx={{
                                        textAlign: 'center',
                                        maxWidth: '320px',
                                        position: 'relative',
                                        padding: '0 20px'
                                    }}>
                                        <Box sx={{
                                            width: '80px',
                                            height: '80px',
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            margin: '0 auto 24px',
                                            boxShadow: '0 10px 30px rgba(0, 150, 136, 0.3)',
                                            animation: 'pulse 2s infinite 0.5s'
                                        }}>
                                            <EncodeIcon sx={{ color: 'white', fontSize: 40 }} />
                                        </Box>
                                        <Typography variant="h5" sx={{
                                            fontSize: '24px',
                                            fontWeight: 600,
                                            marginBottom: '16px',
                                            color: '#FFFFFF'
                                        }}>
                                            1. Encode Message
                                        </Typography>
                                        <Typography variant="body1" sx={{
                                            color: 'rgba(255, 255, 255, 0.7)',
                                            lineHeight: 1.6,
                                            fontSize: '16px'
                                        }}>
                                            Enter your secret message and select an image. Our algorithm hides the message in the image's pixel data without visible changes.
                                        </Typography>
                                        <Button
                                            variant="outlined"
                                            onClick={handleEncodeClick}
                                            sx={{
                                                mt: 2,
                                                color: '#4CAF50',
                                                borderColor: '#4CAF50',
                                                '&:hover': {
                                                    borderColor: '#45a049',
                                                    backgroundColor: 'rgba(76, 175, 80, 0.1)'
                                                }
                                            }}
                                        >
                                            Try Encoding
                                        </Button>
                                    </Box>
                                </Grid>

                                {/* Step 2 */}
                                <Grid item xs={12} md={4} sx={{
                                    display: 'flex',
                                    justifyContent: 'center'
                                }}>
                                    <Box sx={{
                                        textAlign: 'center',
                                        maxWidth: '320px',
                                        position: 'relative',
                                        padding: '0 20px'
                                    }}>
                                        <Box sx={{
                                            width: '80px',
                                            height: '80px',
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            margin: '0 auto 24px',
                                            boxShadow: '0 10px 30px rgba(0, 150, 136, 0.3)',
                                            animation: 'pulse 2s infinite 1s'
                                        }}>
                                            <SecurityIcon sx={{ color: 'white', fontSize: 40 }} />
                                        </Box>
                                        <Typography variant="h5" sx={{
                                            fontSize: '24px',
                                            fontWeight: 600,
                                            marginBottom: '16px',
                                            color: '#FFFFFF'
                                        }}>
                                            2. Secure Sharing
                                        </Typography>
                                        <Typography variant="body1" sx={{
                                            color: 'rgba(255, 255, 255, 0.7)',
                                            lineHeight: 1.6,
                                            fontSize: '16px'
                                        }}>
                                            Share the encoded image anywhere. The hidden message remains invisible to everyone.
                                        </Typography>
                                    </Box>
                                </Grid>

                                {/* Step 3 */}
                                <Grid item xs={12} md={4} sx={{
                                    display: 'flex',
                                    justifyContent: 'center'
                                }}>
                                    <Box sx={{
                                        textAlign: 'center',
                                        maxWidth: '320px',
                                        position: 'relative',
                                        padding: '0 20px'
                                    }}>
                                        <Box sx={{
                                            width: '80px',
                                            height: '80px',
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            margin: '0 auto 24px',
                                            boxShadow: '0 10px 30px rgba(0, 150, 136, 0.3)',
                                            animation: 'pulse 2s infinite 1.5s'
                                        }}>
                                            <DecodeIcon sx={{ color: 'white', fontSize: 40 }} />
                                        </Box>
                                        <Typography variant="h5" sx={{
                                            fontSize: '24px',
                                            fontWeight: 600,
                                            marginBottom: '16px',
                                            color: '#FFFFFF'
                                        }}>
                                            3. Decode Secret
                                        </Typography>
                                        <Typography variant="body1" sx={{
                                            color: 'rgba(255, 255, 255, 0.7)',
                                            lineHeight: 1.6,
                                            fontSize: '16px'
                                        }}>
                                            Upload the encoded image and provide the decryption key to extract the hidden message. Only authorized users can reveal the secret.
                                        </Typography>
                                        <Button
                                            variant="outlined"
                                            onClick={handleDecodeClick}
                                            sx={{
                                                mt: 2,
                                                color: '#4CAF50',
                                                borderColor: '#4CAF50',
                                                '&:hover': {
                                                    borderColor: '#45a049',
                                                    backgroundColor: 'rgba(76, 175, 80, 0.1)'
                                                }
                                            }}
                                        >
                                            Try Decoding
                                        </Button>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                    </Container>
                </section>

                {/* Footer */}
                <footer style={{
                    position: 'relative',
                    zIndex: 1,
                    padding: '80px 0 40px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    borderTop: '1px solid rgba(255, 255, 255, 0.05)'
                }}>
                    <Container maxWidth="lg">
                        <Box sx={{ textAlign: 'center' }}>
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '12px',
                                marginBottom: '24px'
                            }}>
                                <div style={{
                                    width: '50px',
                                    height: '50px',
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <LockIcon sx={{ color: 'white', fontSize: 28 }} />
                                </div>
                                <Typography variant="h1" sx={{
                                    fontSize: { xs: '36px', md: '48px' },
                                    fontWeight: 800,
                                    background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent'
                                }}>
                                    VeilVision
                                </Typography>
                            </Box>
                            <Typography variant="h5" sx={{
                                fontSize: '20px',
                                fontWeight: 600,
                                marginBottom: '32px',
                                color: 'rgba(255, 255, 255, 0.7)'
                            }}>
                                Advanced Image Steganography System
                            </Typography>
                            <Box sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                gap: '32px',
                                flexWrap: 'wrap',
                                marginBottom: '32px'
                            }}>
                                <Button
                                    color="inherit"
                                    sx={{
                                        fontSize: '16px',
                                        color: 'rgba(255, 255, 255, 0.7)',
                                        '&:hover': {
                                            color: '#4CAF50'
                                        }
                                    }}
                                    onClick={handleAboutClick}
                                >
                                    About Us
                                </Button>
                                <Button
                                    color="inherit"
                                    sx={{
                                        fontSize: '16px',
                                        color: 'rgba(255, 255, 255, 0.7)',
                                        '&:hover': {
                                            color: '#4CAF50'
                                        }
                                    }}
                                    onClick={() => handleScrollToSection('how-it-works')}
                                >
                                    How It Works
                                </Button>
                                <Button
                                    color="inherit"
                                    sx={{
                                        fontSize: '16px',
                                        color: 'rgba(255, 255, 255, 0.7)',
                                        '&:hover': {
                                            color: '#4CAF50'
                                        }
                                    }}
                                    onClick={handleEncodeClick}
                                >
                                    Encode
                                </Button>
                                <Button
                                    color="inherit"
                                    sx={{
                                        fontSize: '16px',
                                        color: 'rgba(255, 255, 255, 0.7)',
                                        '&:hover': {
                                            color: '#4CAF50'
                                        }
                                    }}
                                    onClick={handleDecodeClick}
                                >
                                    Decode
                                </Button>
                            </Box>
                            <Typography variant="body2" sx={{
                                color: 'rgba(255, 255, 255, 0.5)',
                                fontSize: '14px',
                                marginBottom: '16px'
                            }}>
                                © 2026 VeilVision. All rights reserved.
                            </Typography>
                        </Box>
                    </Container>
                </footer>
            </main>

            {/* Login Modal */}
            <Modal
                open={loginModalOpen}
                onClose={handleCloseLoginModal}
                aria-labelledby="login-modal"
                aria-describedby="login-form"
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(8px)',
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                }}
            >
                <Box sx={{
                    width: '90%',
                    maxWidth: '800px',
                    maxHeight: '90vh',
                    bgcolor: '#121212',
                    borderRadius: '16px',
                    border: '1px solid #242424',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8)',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}>
                    <IconButton
                        onClick={handleCloseLoginModal}
                        sx={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            zIndex: 10,
                            backgroundColor: 'rgba(0, 0, 0, 0.5)',
                            color: '#FFFFFF',
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            }
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                    <LoginPage
                        isModal={true}
                        onClose={handleCloseLoginModal}
                        onSwitchToSignup={handleSwitchToSignup}
                    />
                </Box>
            </Modal>

            {/* Signup Modal */}
            <Modal
                open={signupModalOpen}
                onClose={handleCloseSignupModal}
                aria-labelledby="signup-modal"
                aria-describedby="signup-form"
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(8px)',
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                }}
            >
                <Box sx={{
                    width: '90%',
                    maxWidth: '800px',
                    maxHeight: '90vh',
                    bgcolor: '#121212',
                    borderRadius: '16px',
                    border: '1px solid #242424',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8)',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'container',
                    overflow: 'hidden',
                }}>
                    <IconButton
                        onClick={handleCloseSignupModal}
                        sx={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            zIndex: 10,
                            backgroundColor: 'rgba(0, 0, 0, 0.5)',
                            color: '#FFFFFF',
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            }
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                    <SignUpPage
                        isModal={true}
                        onClose={handleCloseSignupModal}
                        onSwitchToLogin={handleSwitchToLogin}
                        onSuccess={(email) => handleSignupSuccess(email)}
                    />
                </Box>
            </Modal>

            {/* Verify Code Modal */}
            <Modal
                open={verifyModalOpen}
                onClose={handleCloseVerifyModal}
                aria-labelledby="verify-modal"
                aria-describedby="verify-form"
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(8px)',
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                }}
            >
                <Box sx={{
                    width: '90%',
                    maxWidth: '800px',
                    maxHeight: '90vh',
                    bgcolor: '#121212',
                    borderRadius: '16px',
                    border: '1px solid #242424',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8)',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}>
                    <IconButton
                        onClick={handleCloseVerifyModal}
                        sx={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            zIndex: 10,
                            backgroundColor: 'rgba(0, 0, 0, 0.5)',
                            color: '#FFFFFF',
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            }
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                    <VerifyCodePage
                        isModal={true}
                        onClose={handleCloseVerifyModal}
                        email={verifyEmail}
                    />
                </Box>
            </Modal>

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbar.severity}
                    sx={{
                        width: '100%',
                        backgroundColor: '#121212',
                        color: '#FFFFFF',
                        border: '1px solid #242424',
                        '& .MuiAlert-icon': {
                            color: snackbar.severity === 'success' ? '#4CAF50' :
                                snackbar.severity === 'error' ? '#F44336' :
                                    snackbar.severity === 'warning' ? '#FF9800' : '#2196F3'
                        }
                    }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div>
    );
}

export default HomePage;