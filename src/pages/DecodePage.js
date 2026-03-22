import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Typography,
    Card,
    CardContent,
    Alert,
    CircularProgress,
    IconButton,
    Paper,
    Container,
    Fade,
    Grid,
    LinearProgress,
    Chip,
    Backdrop,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Tooltip,
    Divider,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Menu,
    MenuItem,
    Avatar,
    Badge,
    Zoom,
    Grow,
    Slide
} from '@mui/material';
import {
    CloudUpload as UploadIcon,
    Lock as LockIcon,
    Visibility as VisibilityIcon,
    Download as DownloadIcon,
    ArrowBack as ArrowBackIcon,
    CheckCircle as CheckCircleIcon,
    Error as ErrorIcon,
    Image as ImageIcon,
    TextFields as TextFieldsIcon,
    Security as SecurityIcon,
    ZoomIn as ZoomInIcon,
    ContentCopy as ContentCopyIcon,
    History as HistoryIcon,
    Info as InfoIcon,
    LockOpen as LockOpenIcon,
    Warning as WarningIcon,
    AccountCircle as AccountCircleIcon,
    Logout as LogoutIcon,
    Person as PersonIcon,
    FiberManualRecord as FiberManualRecordIcon,
    KeyboardArrowDown as KeyboardArrowDownIcon,
    CheckCircleOutline as CheckCircleOutlineIcon,
    AutoAwesome as AutoAwesomeIcon,
    Speed as SpeedIcon,
    Analytics as AnalyticsIcon,
    Lightbulb as LightbulbIcon,
    Psychology as PsychologyIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { alpha } from '@mui/material/styles';

const DecodePage = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [decodedText, setDecodedText] = useState('');
    const [imageInfo, setImageInfo] = useState(null);
    const [processingStep, setProcessingStep] = useState('');
    const [backendError, setBackendError] = useState('');
    const [zoomDialogOpen, setZoomDialogOpen] = useState(false);
    const [previewError, setPreviewError] = useState('');
    const [textCopied, setTextCopied] = useState(false);
    const [history, setHistory] = useState([]);
    const [analysisInfo, setAnalysisInfo] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [userInitial, setUserInitial] = useState('');
    const [backgroundPosition, setBackgroundPosition] = useState({ x: 0, y: 0 });
    const [activeStep, setActiveStep] = useState(1);
    const [showStats, setShowStats] = useState(false);
    const [showTip, setShowTip] = useState(0);

    const fileInputRef = useRef(null);
    const decodedTextRef = useRef(null);
    const imageNameRef = useRef('');

    const tips = [
        {
            icon: <LightbulbIcon />,
            text: "Did you know? LSB steganography hides data in the least significant bits of pixels, making changes invisible to the human eye!"
        },
        {
            icon: <PsychologyIcon />,
            text: "Fun fact: Ancient Greeks used to shave messengers' heads, tattoo messages, and wait for hair to grow back before sending them."
        },
        {
            icon: <SecurityIcon />,
            text: "Steganography differs from cryptography - it hides the existence of the message, not just its content."
        },
        {
            icon: <SpeedIcon />,
            text: "A single 1080p image can hide up to 2.5MB of text - that's about 500 pages of plain text!"
        },
        {
            icon: <ImageIcon />,
            text: "PNG images are best for steganography because they use lossless compression, preserving all hidden data."
        }
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setShowTip((prev) => (prev + 1) % tips.length);
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (!user) {
            navigate('/', {
                state: {
                    message: 'Please sign in to decode messages',
                    severity: 'warning'
                }
            });
        }
    }, [user, navigate]);

    useEffect(() => {
        if (user && user.userName) {
            setUserInitial(user.userName.charAt(0).toUpperCase());
        }
    }, [user]);

    useEffect(() => {
        const handleMouseMove = (e) => {
            const x = e.clientX / window.innerWidth;
            const y = e.clientY / window.innerHeight;
            setBackgroundPosition({ x, y });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useEffect(() => {
        if (user) {
            const savedHistory = localStorage.getItem(`decodeHistory_${user.email}`);
            if (savedHistory) {
                try {
                    setHistory(JSON.parse(savedHistory));
                } catch (error) {
                    console.error('Error loading history:', error);
                }
            }
        }
    }, [user]);

    useEffect(() => {
        if (user && history.length > 0) {
            localStorage.setItem(`decodeHistory_${user.email}`, JSON.stringify(history.slice(0, 10)));
        }
    }, [history, user]);

    useEffect(() => {
        const checkBackend = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('http://localhost:8080/api/public/image-encryption/test', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token && { 'Authorization': `Bearer ${token}` })
                    },
                });
                if (!response.ok) {
                    setBackendError('Backend server responded with error. Please check if it\'s running on port 8080.');
                }
            } catch (error) {
                console.error('Backend check failed:', error);
                setBackendError('Cannot connect to backend server. Please make sure it\'s running on port 8080.');
            }
        };
        if (user) {
            checkBackend();
        }
    }, [user]);

    useEffect(() => {
        if (decodedText) {
            setActiveStep(3);
        } else if (image) {
            setActiveStep(2);
        } else {
            setActiveStep(1);
        }
    }, [image, decodedText]);

    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = async () => {
        await logout();
        handleMenuClose();
        navigate('/');
    };

    const handleScrollToSection = (sectionId) => {
        navigate('/');
        setTimeout(() => {
            const section = document.getElementById(sectionId);
            if (section) {
                section.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    };

    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError('Please upload an image file (JPG, PNG, BMP, GIF)');
            return;
        }

        if (file.size > 50 * 1024 * 1024) {
            setError('Image size should be less than 50MB');
            return;
        }

        setImage(file);
        imageNameRef.current = file.name;

        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result);
        };
        reader.readAsDataURL(file);

        setDecodedText('');
        setImageInfo(null);
        setError('');
        setSuccess('');
        setPreviewError('');
        setAnalysisInfo(null);
        setTextCopied(false);
        setShowStats(false);

        getImageInfo(file);
    };

    const getImageInfo = (file) => {
        const img = new Image();
        img.onload = () => {
            setImageInfo({
                name: file.name,
                size: formatFileSize(file.size),
                dimensions: `${img.width} × ${img.height}`,
                format: file.type.split('/')[1].toUpperCase(),
                width: img.width,
                height: img.height,
                pixels: img.width * img.height,
                lastModified: new Date(file.lastModified).toLocaleDateString()
            });
        };
        img.src = URL.createObjectURL(file);
    };

    const handleDecode = async () => {
        if (!image) {
            setError('Please select an encoded image first');
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');
        setProcessingStep('Analyzing image for hidden data...');
        setDecodedText('');
        setAnalysisInfo(null);
        setTextCopied(false);
        setShowStats(false);

        try {
            const formData = new FormData();
            formData.append('image', image);

            setProcessingStep('Extracting hidden message using LSB algorithm...');

            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Authentication required. Please login again.');
            }

            const response = await fetch('http://localhost:8080/api/public/image-encryption/extract-text', {
                method: 'POST',
                body: formData,
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Session expired. Please login again.');
                }
                if (response.status === 400) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'No hidden message found in this image.');
                }
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                setDecodedText(data.extractedText);
                setSuccess(`Hidden message found! (${data.textLength} characters)`);
                setShowStats(true);

                setAnalysisInfo({
                    textLength: data.textLength,
                    extractionTime: new Date().toLocaleTimeString(),
                    characters: data.extractedText.length,
                    containsSpecialChars: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(data.extractedText),
                    containsNumbers: /\d/.test(data.extractedText),
                    containsLetters: /[a-zA-Z]/.test(data.extractedText)
                });

                if (user) {
                    const historyItem = {
                        id: Date.now(),
                        imageName: image.name,
                        text: data.extractedText.length > 100 ?
                            data.extractedText.substring(0, 100) + '...' :
                            data.extractedText,
                        textLength: data.textLength,
                        timestamp: new Date().toLocaleString(),
                        characters: data.extractedText.length
                    };

                    setHistory(prev => [historyItem, ...prev].slice(0, 10));
                }
            } else {
                throw new Error(data.message || 'No hidden message found.');
            }
        } catch (error) {
            console.error('Decoding error:', error);
            setError(error.message || 'Failed to extract hidden message. This image may not contain encoded data.');
        } finally {
            setLoading(false);
            setProcessingStep('');
        }
    };

    const handleCopyText = () => {
        if (decodedTextRef.current) {
            navigator.clipboard.writeText(decodedText)
                .then(() => {
                    setTextCopied(true);
                    setTimeout(() => setTextCopied(false), 2000);
                })
                .catch(err => {
                    console.error('Failed to copy text: ', err);
                    setError('Failed to copy text to clipboard');
                });
        }
    };

    const handleClearHistory = () => {
        setHistory([]);
        if (user) {
            localStorage.removeItem(`decodeHistory_${user.email}`);
        }
    };

    const handleLoadFromHistory = (historyItem) => {
        setDecodedText(historyItem.text);
        setSuccess(`Loaded from history (${historyItem.timestamp})`);

        setAnalysisInfo({
            textLength: historyItem.textLength,
            extractionTime: historyItem.timestamp,
            characters: historyItem.characters
        });
        setShowStats(true);
    };

    const handleReset = () => {
        setImage(null);
        setPreview('');
        setDecodedText('');
        setImageInfo(null);
        setError('');
        setSuccess('');
        setPreviewError('');
        setAnalysisInfo(null);
        setTextCopied(false);
        setShowStats(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleDragOver = (event) => {
        event.preventDefault();
        event.stopPropagation();
    };

    const handleDrop = (event) => {
        event.preventDefault();
        event.stopPropagation();

        const files = event.dataTransfer.files;
        if (files && files.length > 0) {
            const file = files[0];
            const newEvent = { target: { files: [file] } };
            handleImageUpload(newEvent);
        }
    };

    const handleZoomOpen = () => {
        setZoomDialogOpen(true);
    };

    const handleZoomClose = () => {
        setZoomDialogOpen(false);
    };

    const handleImageError = () => {
        setPreviewError('Failed to load image. The file might be corrupted.');
    };

    const getTextAnalysis = () => {
        if (!decodedText) return null;

        const lines = decodedText.split('\n').length;
        const words = decodedText.trim().split(/\s+/).length;
        const sentences = decodedText.split(/[.!?]+/).length - 1;

        return {
            lines,
            words,
            sentences
        };
    };

    const textAnalysis = getTextAnalysis();

    if (!user) {
        return (
            <Backdrop open={true} sx={{ zIndex: 9999 }}>
                <CircularProgress sx={{ color: '#4CAF50' }} />
            </Backdrop>
        );
    }

    return (
        <Box sx={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0A0A0A 0%, #1A1A1A 100%)',
            color: '#FFFFFF',
            fontFamily: "'Inter', sans-serif",
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Animated Background */}
            <Box
                sx={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 0,
                    background: `
                        radial-gradient(
                            circle at ${backgroundPosition.x * 100}% ${backgroundPosition.y * 100}%,
                            ${alpha('#009688', 0.15)} 0%,
                            transparent 50%
                        ),
                        radial-gradient(
                            circle at ${100 - backgroundPosition.x * 100}% ${100 - backgroundPosition.y * 100}%,
                            ${alpha('#4CAF50', 0.15)} 0%,
                            transparent 50%
                        ),
                        #0A0A0A
                    `,
                    transition: 'background 0.3s ease-out'
                }}
            />

            {/* Floating particles */}
            <Box
                sx={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 0,
                    pointerEvents: 'none',
                    opacity: 0.5
                }}
            >
                {[...Array(20)].map((_, i) => (
                    <Box
                        key={i}
                        sx={{
                            position: 'absolute',
                            width: '3px',
                            height: '3px',
                            background: i % 2 === 0 ? alpha('#009688', 0.5) : alpha('#4CAF50', 0.5),
                            borderRadius: '50%',
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animation: `float ${15 + Math.random() * 10}s infinite ${i * 0.5}s ease-in-out`,
                            boxShadow: `0 0 20px ${i % 2 === 0 ? alpha('#009688', 0.5) : alpha('#4CAF50', 0.5)}`
                        }}
                    />
                ))}
            </Box>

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
                
                @keyframes glow {
                    0%, 100% { box-shadow: 0 0 20px ${alpha('#009688', 0.3)}; }
                    50% { box-shadow: 0 0 40px ${alpha('#4CAF50', 0.5)}; }
                }
                
                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>

            {/* Header */}
            <Box
                component="header"
                sx={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 1000,
                    backgroundColor: alpha('#0A0A0A', 0.95),
                    backdropFilter: 'blur(10px)',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
                }}
            >
                <Box sx={{ padding: '0 24px' }}>
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        height: '80px',
                        maxWidth: '1280px',
                        margin: '0 auto'
                    }}>
                        {/* Logo */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <Box
                                onClick={() => navigate('/')}
                                sx={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    animation: 'pulse 3s infinite',
                                    cursor: 'pointer',
                                    transition: 'transform 0.3s ease',
                                    '&:hover': {
                                        transform: 'scale(1.1)'
                                    }
                                }}
                            >
                                <LockOpenIcon sx={{ color: 'white', fontSize: 24 }} />
                            </Box>
                            <Typography
                                variant="h6"
                                onClick={() => navigate('/')}
                                sx={{
                                    fontWeight: 700,
                                    background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    cursor: 'pointer',
                                    letterSpacing: '-0.5px'
                                }}
                            >
                                VeilVision
                            </Typography>
                        </Box>

                        {/* Navigation */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                            <Button
                                color="inherit"
                                onClick={() => navigate('/')}
                                sx={{
                                    fontWeight: 500,
                                    fontSize: '16px',
                                    color: '#FFFFFF',
                                    position: 'relative',
                                    '&::after': {
                                        content: '""',
                                        position: 'absolute',
                                        bottom: 0,
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        width: '0%',
                                        height: '2px',
                                        background: 'linear-gradient(90deg, #009688, #4CAF50)',
                                        transition: 'width 0.3s ease'
                                    },
                                    '&:hover::after': {
                                        width: '80%'
                                    }
                                }}
                            >
                                Home
                            </Button>
                            <Button
                                color="inherit"
                                onClick={() => handleScrollToSection('how-it-works')}
                                sx={{
                                    fontWeight: 500,
                                    fontSize: '16px',
                                    color: '#FFFFFF',
                                    position: 'relative',
                                    '&::after': {
                                        content: '""',
                                        position: 'absolute',
                                        bottom: 0,
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        width: '0%',
                                        height: '2px',
                                        background: 'linear-gradient(90deg, #009688, #4CAF50)',
                                        transition: 'width 0.3s ease'
                                    },
                                    '&:hover::after': {
                                        width: '80%'
                                    }
                                }}
                            >
                                How It Works
                            </Button>
                            <Button
                                color="inherit"
                                onClick={() => navigate('/encode')}
                                sx={{
                                    fontWeight: 500,
                                    fontSize: '16px',
                                    color: '#FFFFFF',
                                    position: 'relative',
                                    '&::after': {
                                        content: '""',
                                        position: 'absolute',
                                        bottom: 0,
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        width: '0%',
                                        height: '2px',
                                        background: 'linear-gradient(90deg, #009688, #4CAF50)',
                                        transition: 'width 0.3s ease'
                                    },
                                    '&:hover::after': {
                                        width: '80%'
                                    }
                                }}
                            >
                                Encode
                            </Button>
                            <Button
                                color="inherit"
                                sx={{
                                    fontWeight: 500,
                                    fontSize: '16px',
                                    color: '#4CAF50',
                                    borderBottom: '2px solid #4CAF50',
                                    borderRadius: 0,
                                    pb: 1
                                }}
                            >
                                Decode
                            </Button>
                        </Box>

                        {/* User Menu */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            {user ? (
                                <>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Typography sx={{
                                            color: alpha('#FFFFFF', 0.8),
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
                                                width: '40px',
                                                height: '40px',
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
                                        PaperProps={{
                                            sx: {
                                                backgroundColor: '#121212',
                                                color: '#FFFFFF',
                                                border: '1px solid #242424',
                                                marginTop: '8px',
                                                minWidth: '200px',
                                                boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                                            }
                                        }}
                                    >
                                        <MenuItem onClick={() => { handleMenuClose(); navigate('/profile'); }} sx={{ py: 1.5 }}>
                                            <PersonIcon sx={{ mr: 2, fontSize: '20px', color: '#009688' }} />
                                            Profile
                                        </MenuItem>
                                        <MenuItem onClick={() => navigate('/encode')} sx={{ py: 1.5 }}>
                                            <LockIcon sx={{ mr: 2, fontSize: '20px', color: '#009688' }} />
                                            Encode Message
                                        </MenuItem>
                                        <MenuItem onClick={() => navigate('/decode')} sx={{ py: 1.5 }}>
                                            <VisibilityIcon sx={{ mr: 2, fontSize: '20px', color: '#009688' }} />
                                            Decode Message
                                        </MenuItem>
                                        <Divider sx={{ borderColor: '#242424', my: 1 }} />
                                        <MenuItem onClick={handleLogout} sx={{ py: 1.5 }}>
                                            <LogoutIcon sx={{ mr: 2, fontSize: '20px', color: '#f44336' }} />
                                            Logout
                                        </MenuItem>
                                    </Menu>
                                </>
                            ) : null}
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* Backend Error Alert */}
            {backendError && (
                <Slide direction="down" in={!!backendError}>
                    <Alert
                        severity="error"
                        sx={{
                            position: 'fixed',
                            top: 100,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            zIndex: 9999,
                            width: '90%',
                            maxWidth: '600px',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                            border: '1px solid #f44336'
                        }}
                    >
                        <Typography variant="body1" fontWeight="bold">
                            Backend Connection Error
                        </Typography>
                        <Typography variant="body2">
                            {backendError}
                        </Typography>
                        <Typography variant="caption" sx={{ display: 'block', mt: 1, color: alpha('#FFFFFF', 0.7) }}>
                            Make sure:
                            1. Spring Boot backend is running on port 8080
                            2. PostgreSQL database is running
                            3. All required services are started
                        </Typography>
                    </Alert>
                </Slide>
            )}

            <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1, py: 4, mt: 2 }}>
                {/* Hero Section */}
                <Box
                    sx={{
                        textAlign: 'center',
                        mb: 6,
                        position: 'relative'
                    }}
                >
                    <Box
                        sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: '200px',
                            height: '200px',
                            background: `radial-gradient(circle, ${alpha('#009688', 0.2)} 0%, transparent 70%)`,
                            borderRadius: '50%',
                            filter: 'blur(50px)',
                            zIndex: -1
                        }}
                    />

                    <Box
                        sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 2,
                            mb: 3,
                            position: 'relative'
                        }}
                    >
                        <Box
                            sx={{
                                width: 80,
                                height: 80,
                                borderRadius: '20px',
                                background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                animation: 'glow 3s infinite',
                                boxShadow: `0 10px 30px ${alpha('#009688', 0.3)}`
                            }}
                        >
                            <LockOpenIcon sx={{ fontSize: 40, color: 'white' }} />
                        </Box>
                    </Box>

                    <Typography
                        variant="h2"
                        sx={{
                            fontSize: { xs: '36px', sm: '48px', md: '56px' },
                            fontWeight: 800,
                            lineHeight: 1.1,
                            mb: 2,
                            background: 'linear-gradient(135deg, #009688, #4CAF50, #009688)',
                            backgroundSize: '200% 200%',
                            animation: 'gradient 3s ease infinite',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}
                    >
                        Decode Secret Message
                    </Typography>

                    <Typography
                        variant="h6"
                        sx={{
                            color: alpha('#FFFFFF', 0.8),
                            maxWidth: '600px',
                            mx: 'auto',
                            fontSize: { xs: '16px', md: '18px' },
                            lineHeight: 1.6
                        }}
                    >
                        Extract hidden messages from images using advanced LSB steganography
                    </Typography>
                </Box>

                {/* Progress Steps */}
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        mb: 6,
                        gap: { xs: 2, md: 4 }
                    }}
                >
                    {[
                        { step: 1, label: 'Upload Image', icon: <ImageIcon /> },
                        { step: 2, label: 'Extract Message', icon: <AutoAwesomeIcon /> },
                        { step: 3, label: 'View Results', icon: <TextFieldsIcon /> }
                    ].map((item) => (
                        <Box
                            key={item.step}
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                position: 'relative',
                                flex: { xs: 1, md: '0 1 auto' }
                            }}
                        >
                            <Badge
                                overlap="circular"
                                badgeContent={
                                    activeStep > item.step ? (
                                        <CheckCircleIcon sx={{ color: '#4CAF50', fontSize: 20 }} />
                                    ) : null
                                }
                            >
                                <Box
                                    sx={{
                                        width: { xs: 50, md: 60 },
                                        height: { xs: 50, md: 60 },
                                        borderRadius: '50%',
                                        background: activeStep >= item.step
                                            ? 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)'
                                            : alpha('#FFFFFF', 0.1),
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        border: activeStep === item.step ? `3px solid ${alpha('#4CAF50', 0.5)}` : 'none',
                                        boxShadow: activeStep >= item.step ? `0 0 20px ${alpha('#009688', 0.5)}` : 'none',
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    <Box sx={{ color: activeStep >= item.step ? 'white' : alpha('#FFFFFF', 0.5) }}>
                                        {React.cloneElement(item.icon, { sx: { fontSize: { xs: 24, md: 28 } } })}
                                    </Box>
                                </Box>
                            </Badge>
                            <Typography
                                sx={{
                                    mt: 1,
                                    fontSize: { xs: '12px', md: '14px' },
                                    fontWeight: activeStep === item.step ? 600 : 400,
                                    color: activeStep >= item.step ? '#FFFFFF' : alpha('#FFFFFF', 0.5)
                                }}
                            >
                                {item.label}
                            </Typography>
                        </Box>
                    ))}
                </Box>

                <Grid container spacing={4}>
                    {/* Left Column - Upload Section */}
                    <Grid item xs={12} md={6}>
                        <Grow in={true} timeout={500}>
                            <Card
                                sx={{
                                    background: alpha('#121212', 0.95),
                                    border: `1px solid ${alpha('#FFFFFF', 0.1)}`,
                                    borderRadius: '24px',
                                    backdropFilter: 'blur(10px)',
                                    height: 'fit-content',
                                    overflow: 'visible',
                                    position: 'relative',
                                    boxShadow: `0 20px 40px ${alpha('#000000', 0.5)}`
                                }}
                            >
                                {/* Decorative gradient line */}
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        height: '4px',
                                        background: 'linear-gradient(90deg, #009688, #4CAF50, #009688)',
                                        borderTopLeftRadius: '24px',
                                        borderTopRightRadius: '24px'
                                    }}
                                />

                                <CardContent sx={{ p: 4 }}>
                                    {/* Step 1: Upload Image */}
                                    <Box>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 2,
                                                mb: 3
                                            }}
                                        >
                                            <Avatar
                                                sx={{
                                                    bgcolor: activeStep >= 1 ? '#009688' : alpha('#FFFFFF', 0.1),
                                                    color: 'white',
                                                    width: 40,
                                                    height: 40,
                                                    fontSize: '18px',
                                                    fontWeight: 'bold'
                                                }}
                                            >
                                                1
                                            </Avatar>
                                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                                Upload Encoded Image
                                            </Typography>
                                            {image && (
                                                <Chip
                                                    icon={<CheckCircleIcon sx={{ fontSize: 16 }} />}
                                                    label="Uploaded"
                                                    size="small"
                                                    sx={{
                                                        bgcolor: alpha('#4CAF50', 0.2),
                                                        color: '#4CAF50',
                                                        borderColor: '#4CAF50',
                                                        ml: 'auto'
                                                    }}
                                                    variant="outlined"
                                                />
                                            )}
                                        </Box>

                                        {/* Image Upload Area */}
                                        <Paper
                                            onDragOver={handleDragOver}
                                            onDrop={handleDrop}
                                            onClick={() => fileInputRef.current?.click()}
                                            sx={{
                                                p: 4,
                                                textAlign: 'center',
                                                border: `2px dashed ${image ? '#4CAF50' : alpha('#FFFFFF', 0.2)}`,
                                                borderRadius: '16px',
                                                backgroundColor: image ? alpha('#009688', 0.05) : alpha('#1A1A1A', 0.5),
                                                cursor: 'pointer',
                                                transition: 'all 0.3s ease',
                                                position: 'relative',
                                                overflow: 'hidden',
                                                '&:hover': {
                                                    borderColor: '#009688',
                                                    backgroundColor: alpha('#009688', 0.1)
                                                },
                                                '&::before': image ? {
                                                    content: '""',
                                                    position: 'absolute',
                                                    top: 0,
                                                    left: 0,
                                                    right: 0,
                                                    bottom: 0,
                                                    background: `repeating-linear-gradient(45deg, ${alpha('#009688', 0.05)} 0px, ${alpha('#009688', 0.05)} 10px, transparent 10px, transparent 20px)`,
                                                    pointerEvents: 'none'
                                                } : {}
                                            }}
                                        >
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageUpload}
                                                style={{ display: 'none' }}
                                            />

                                            <UploadIcon
                                                sx={{
                                                    fontSize: 48,
                                                    color: image ? '#4CAF50' : '#009688',
                                                    mb: 2,
                                                    animation: image ? 'pulse 2s infinite' : 'none'
                                                }}
                                            />
                                            <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 1 }}>
                                                {image ? 'Image Selected' : 'Drag & Drop or Click to Upload'}
                                            </Typography>
                                            <Typography variant="body2" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                Upload an image that contains a hidden message
                                            </Typography>

                                            {/* Interesting text added below */}
                                            <Box
                                                sx={{
                                                    mt: 3,
                                                    pt: 2,
                                                    borderTop: `1px dashed ${alpha('#009688', 0.3)}`,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: 1,
                                                    color: alpha('#009688', 0.8)
                                                }}
                                            >
                                                <PsychologyIcon sx={{ fontSize: 18 }} />
                                                <Typography variant="caption" sx={{ fontStyle: 'italic' }}>
                                                    The secret you seek is hidden in plain sight
                                                </Typography>
                                            </Box>

                                            {image && (
                                                <Chip
                                                    icon={<ImageIcon />}
                                                    label={image.name}
                                                    onDelete={handleReset}
                                                    sx={{
                                                        mt: 2,
                                                        bgcolor: alpha('#009688', 0.2),
                                                        color: '#FFFFFF',
                                                        maxWidth: '100%',
                                                        '& .MuiChip-deleteIcon': {
                                                            color: '#FFFFFF',
                                                            '&:hover': {
                                                                color: '#f44336'
                                                            }
                                                        }
                                                    }}
                                                />
                                            )}
                                        </Paper>

                                        {/* Image Info */}
                                        {imageInfo && (
                                            <Zoom in={true}>
                                                <Box
                                                    sx={{
                                                        mt: 3,
                                                        p: 3,
                                                        background: alpha('#1A1A1A', 0.8),
                                                        borderRadius: '16px',
                                                        border: `1px solid ${alpha('#009688', 0.3)}`
                                                    }}
                                                >
                                                    <Typography
                                                        variant="subtitle2"
                                                        sx={{
                                                            color: '#009688',
                                                            mb: 2,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 0.5,
                                                            fontWeight: 600
                                                        }}
                                                    >
                                                        <ImageIcon fontSize="small" />
                                                        Image Information
                                                    </Typography>

                                                    <Grid container spacing={2}>
                                                        <Grid item xs={6}>
                                                            <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                                File Name
                                                            </Typography>
                                                            <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 500 }}>
                                                                {imageInfo.name}
                                                            </Typography>
                                                        </Grid>
                                                        <Grid item xs={6}>
                                                            <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                                Size
                                                            </Typography>
                                                            <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 500 }}>
                                                                {imageInfo.size}
                                                            </Typography>
                                                        </Grid>
                                                        <Grid item xs={6}>
                                                            <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                                Dimensions
                                                            </Typography>
                                                            <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 500 }}>
                                                                {imageInfo.dimensions}
                                                            </Typography>
                                                        </Grid>
                                                        <Grid item xs={6}>
                                                            <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                                Format
                                                            </Typography>
                                                            <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 500 }}>
                                                                {imageInfo.format}
                                                            </Typography>
                                                        </Grid>
                                                        <Grid item xs={12}>
                                                            <Divider sx={{ borderColor: alpha('#FFFFFF', 0.1), my: 1 }} />
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                                                                <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                                    Total Pixels
                                                                </Typography>
                                                                <Typography variant="body2" sx={{ color: '#4CAF50', fontWeight: 600 }}>
                                                                    {imageInfo.pixels.toLocaleString()}
                                                                </Typography>
                                                            </Box>
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                                                                <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                                    Last Modified
                                                                </Typography>
                                                                <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 500 }}>
                                                                    {imageInfo.lastModified}
                                                                </Typography>
                                                            </Box>
                                                        </Grid>
                                                    </Grid>
                                                </Box>
                                            </Zoom>
                                        )}

                                        {/* Image Preview */}
                                        {preview && (
                                            <Box sx={{ mt: 3 }}>
                                                <Typography variant="subtitle2" sx={{ color: '#FFFFFF', mb: 1 }}>
                                                    Preview:
                                                </Typography>
                                                <Paper
                                                    sx={{
                                                        height: 180,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        background: alpha('#1A1A1A', 0.8),
                                                        borderRadius: '12px',
                                                        overflow: 'hidden',
                                                        position: 'relative',
                                                        border: `1px solid ${alpha('#009688', 0.3)}`
                                                    }}
                                                >
                                                    <img
                                                        src={preview}
                                                        alt="Uploaded"
                                                        onError={handleImageError}
                                                        style={{
                                                            width: '100%',
                                                            height: '100%',
                                                            objectFit: 'contain'
                                                        }}
                                                    />
                                                    <IconButton
                                                        onClick={handleZoomOpen}
                                                        sx={{
                                                            position: 'absolute',
                                                            top: 8,
                                                            right: 8,
                                                            background: alpha('#000000', 0.7),
                                                            color: 'white',
                                                            '&:hover': {
                                                                background: alpha('#009688', 0.7)
                                                            }
                                                        }}
                                                        size="small"
                                                    >
                                                        <ZoomInIcon fontSize="small" />
                                                    </IconButton>
                                                    <Box
                                                        sx={{
                                                            position: 'absolute',
                                                            bottom: 8,
                                                            left: 8,
                                                            background: alpha('#009688', 0.9),
                                                            color: 'white',
                                                            padding: '4px 8px',
                                                            borderRadius: '4px',
                                                            fontSize: '10px',
                                                            fontWeight: 'bold'
                                                        }}
                                                    >
                                                        ENCODED
                                                    </Box>
                                                </Paper>
                                            </Box>
                                        )}
                                    </Box>

                                    {/* Interesting rotating tip above buttons */}
                                    <Fade in={true} key={showTip}>
                                        <Box
                                            sx={{
                                                my: 3,
                                                p: 2,
                                                background: `linear-gradient(135deg, ${alpha('#009688', 0.1)} 0%, ${alpha('#4CAF50', 0.1)} 100%)`,
                                                borderRadius: '12px',
                                                border: `1px solid ${alpha('#009688', 0.3)}`,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 2,
                                                animation: 'slideIn 0.5s ease'
                                            }}
                                        >
                                            <Avatar
                                                sx={{
                                                    bgcolor: alpha('#009688', 0.2),
                                                    color: '#009688',
                                                    width: 40,
                                                    height: 40
                                                }}
                                            >
                                                {tips[showTip].icon}
                                            </Avatar>
                                            <Typography variant="body2" sx={{ color: alpha('#FFFFFF', 0.9) }}>
                                                {tips[showTip].text}
                                            </Typography>
                                        </Box>
                                    </Fade>

                                    {/* Buttons Row - Extract and Reset side by side with 60/40 ratio */}
                                    <Box sx={{ display: 'flex', gap: 2, width: '100%' }}>
                                        <Button
                                            variant="contained"
                                            onClick={handleDecode}
                                            disabled={loading || !image}
                                            startIcon={loading ? <CircularProgress size={20} sx={{ color: '#FFFFFF' }} /> : <AutoAwesomeIcon />}
                                            sx={{
                                                flex: 1.5,
                                                py: 2,
                                                background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                                borderRadius: '16px',
                                                fontSize: '18px',
                                                fontWeight: 600,
                                                textTransform: 'none',
                                                boxShadow: `0 10px 30px ${alpha('#009688', 0.3)}`,
                                                '&:hover': {
                                                    background: 'linear-gradient(135deg, #008577 0%, #45a049 100%)',
                                                    transform: 'translateY(-2px)',
                                                    boxShadow: `0 15px 40px ${alpha('#009688', 0.4)}`
                                                },
                                                '&:disabled': {
                                                    background: '#374151',
                                                    color: '#9CA3AF'
                                                }
                                            }}
                                        >
                                            {loading ? 'Extracting...' : '🔓 Extract Hidden Message'}
                                        </Button>

                                        <Button
                                            variant="outlined"
                                            onClick={handleReset}
                                            disabled={loading}
                                            sx={{
                                                flex: 1,
                                                py: 2,
                                                borderColor: alpha('#FFFFFF', 0.2),
                                                color: '#FFFFFF',
                                                borderRadius: '16px',
                                                fontSize: '18px',
                                                fontWeight: 600,
                                                textTransform: 'none',
                                                whiteSpace: 'nowrap',
                                                '&:hover': {
                                                    borderColor: '#009688',
                                                    backgroundColor: alpha('#009688', 0.1),
                                                    transform: 'translateY(-2px)'
                                                }
                                            }}
                                        >
                                            Reset All
                                        </Button>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grow>

                        {/* History Section */}
                        {history.length > 0 && (
                            <Grow in={true} timeout={900}>
                                <Card
                                    sx={{
                                        mt: 4,
                                        background: alpha('#121212', 0.95),
                                        border: `1px solid ${alpha('#FFFFFF', 0.1)}`,
                                        borderRadius: '20px',
                                        backdropFilter: 'blur(10px)',
                                        overflow: 'visible',
                                        position: 'relative'
                                    }}
                                >
                                    <CardContent sx={{ p: 3 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                            <Typography variant="h6" sx={{
                                                color: '#FFFFFF',
                                                fontWeight: 600,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1
                                            }}>
                                                <HistoryIcon sx={{ color: '#009688' }} />
                                                Decoding History
                                            </Typography>
                                            <Button
                                                size="small"
                                                onClick={handleClearHistory}
                                                sx={{
                                                    color: '#009688',
                                                    '&:hover': {
                                                        backgroundColor: alpha('#009688', 0.1)
                                                    }
                                                }}
                                            >
                                                Clear
                                            </Button>
                                        </Box>

                                        <List sx={{ maxHeight: 250, overflow: 'auto' }}>
                                            {history.map((item, index) => (
                                                <React.Fragment key={item.id}>
                                                    <ListItem
                                                        button
                                                        onClick={() => handleLoadFromHistory(item)}
                                                        sx={{
                                                            borderRadius: '12px',
                                                            mb: 0.5,
                                                            transition: 'all 0.2s ease',
                                                            '&:hover': {
                                                                backgroundColor: alpha('#009688', 0.15)
                                                            }
                                                        }}
                                                    >
                                                        <ListItemIcon>
                                                            <Avatar
                                                                sx={{
                                                                    width: 32,
                                                                    height: 32,
                                                                    bgcolor: alpha('#009688', 0.2),
                                                                    color: '#009688'
                                                                }}
                                                            >
                                                                {index + 1}
                                                            </Avatar>
                                                        </ListItemIcon>
                                                        <ListItemText
                                                            primary={
                                                                <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 500 }}>
                                                                    {item.imageName}
                                                                </Typography>
                                                            }
                                                            secondary={
                                                                <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.6) }}>
                                                                    {item.text} • {item.timestamp}
                                                                </Typography>
                                                            }
                                                        />
                                                    </ListItem>
                                                    {index < history.length - 1 && (
                                                        <Divider sx={{ borderColor: alpha('#FFFFFF', 0.1) }} />
                                                    )}
                                                </React.Fragment>
                                            ))}
                                        </List>
                                    </CardContent>
                                </Card>
                            </Grow>
                        )}
                    </Grid>

                    {/* Right Column - Results Section */}
                    <Grid item xs={12} md={6}>
                        <Grow in={true} timeout={700}>
                            <Card
                                sx={{
                                    background: alpha('#121212', 0.95),
                                    border: `1px solid ${alpha('#FFFFFF', 0.1)}`,
                                    borderRadius: '24px',
                                    backdropFilter: 'blur(10px)',
                                    height: '100%',
                                    position: 'relative',
                                    overflow: 'visible',
                                    boxShadow: `0 20px 40px ${alpha('#000000', 0.5)}`
                                }}
                            >
                                {/* Decorative gradient line */}
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        height: '4px',
                                        background: 'linear-gradient(90deg, #4CAF50, #009688, #4CAF50)',
                                        borderTopLeftRadius: '24px',
                                        borderTopRightRadius: '24px'
                                    }}
                                />

                                <CardContent sx={{ p: 4 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                                        <Avatar
                                            sx={{
                                                bgcolor: '#009688',
                                                color: 'white',
                                                width: 40,
                                                height: 40
                                            }}
                                        >
                                            2
                                        </Avatar>
                                        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                            Extracted Message
                                        </Typography>
                                        {decodedText && (
                                            <Chip
                                                icon={<CheckCircleIcon sx={{ fontSize: 16 }} />}
                                                label="Success"
                                                size="small"
                                                sx={{
                                                    bgcolor: alpha('#4CAF50', 0.2),
                                                    color: '#4CAF50',
                                                    borderColor: '#4CAF50',
                                                    ml: 'auto'
                                                }}
                                                variant="outlined"
                                            />
                                        )}
                                    </Box>

                                    {/* Processing Status */}
                                    {processingStep && (
                                        <Box sx={{ mb: 4 }}>
                                            <Typography variant="body2" sx={{ color: '#009688', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <CircularProgress size={16} sx={{ color: '#009688' }} />
                                                {processingStep}
                                            </Typography>
                                            <LinearProgress
                                                sx={{
                                                    height: 6,
                                                    borderRadius: 3,
                                                    bgcolor: alpha('#009688', 0.2),
                                                    '& .MuiLinearProgress-bar': {
                                                        background: 'linear-gradient(90deg, #009688, #4CAF50)'
                                                    }
                                                }}
                                            />
                                        </Box>
                                    )}

                                    {/* Error Message */}
                                    {error && (
                                        <Fade in={!!error}>
                                            <Alert
                                                severity="error"
                                                sx={{
                                                    mb: 3,
                                                    borderRadius: '12px',
                                                    bgcolor: alpha('#f44336', 0.1),
                                                    color: '#FFFFFF',
                                                    border: '1px solid #f44336'
                                                }}
                                            >
                                                <Typography variant="body2">{error}</Typography>
                                            </Alert>
                                        </Fade>
                                    )}

                                    {/* Success Message */}
                                    {success && (
                                        <Fade in={!!success}>
                                            <Alert
                                                severity="success"
                                                icon={<CheckCircleIcon />}
                                                sx={{
                                                    mb: 3,
                                                    borderRadius: '12px',
                                                    bgcolor: alpha('#4CAF50', 0.1),
                                                    color: '#FFFFFF',
                                                    border: '1px solid #4CAF50'
                                                }}
                                            >
                                                <Typography variant="body2" fontWeight="bold">
                                                    {success}
                                                </Typography>
                                            </Alert>
                                        </Fade>
                                    )}

                                    {/* Preview Error */}
                                    {previewError && (
                                        <Fade in={!!previewError}>
                                            <Alert severity="warning" sx={{ mb: 3, borderRadius: '12px' }}>
                                                {previewError}
                                            </Alert>
                                        </Fade>
                                    )}

                                    {/* Decoded Text Area */}
                                    <Box sx={{ mb: 3 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                            <Typography variant="subtitle2" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                Hidden Message:
                                            </Typography>
                                            {decodedText && (
                                                <Tooltip title={textCopied ? "Copied!" : "Copy to clipboard"}>
                                                    <IconButton
                                                        onClick={handleCopyText}
                                                        size="small"
                                                        sx={{
                                                            color: textCopied ? '#4CAF50' : '#009688',
                                                            '&:hover': {
                                                                backgroundColor: alpha('#009688', 0.1)
                                                            }
                                                        }}
                                                    >
                                                        <ContentCopyIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                        </Box>

                                        <Paper
                                            sx={{
                                                p: 3,
                                                background: alpha('#1A1A1A', 0.8),
                                                borderRadius: '16px',
                                                border: `1px solid ${decodedText ? alpha('#4CAF50', 0.3) : alpha('#FFFFFF', 0.1)}`,
                                                minHeight: '220px',
                                                maxHeight: '350px',
                                                overflow: 'auto',
                                                position: 'relative'
                                            }}
                                        >
                                            {decodedText ? (
                                                <>
                                                    <Typography
                                                        ref={decodedTextRef}
                                                        variant="body1"
                                                        sx={{
                                                            color: '#FFFFFF',
                                                            whiteSpace: 'pre-wrap',
                                                            wordBreak: 'break-word',
                                                            fontFamily: "'Courier New', monospace",
                                                            lineHeight: 1.6,
                                                            fontSize: '15px'
                                                        }}
                                                    >
                                                        {decodedText}
                                                    </Typography>
                                                    <Box
                                                        sx={{
                                                            position: 'absolute',
                                                            top: 8,
                                                            right: 8,
                                                            background: alpha('#4CAF50', 0.2),
                                                            color: '#4CAF50',
                                                            padding: '2px 8px',
                                                            borderRadius: '4px',
                                                            fontSize: '10px',
                                                            fontWeight: 'bold'
                                                        }}
                                                    >
                                                        {decodedText.length} chars
                                                    </Box>
                                                </>
                                            ) : (
                                                <Box sx={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    height: '180px',
                                                    color: alpha('#FFFFFF', 0.5)
                                                }}>
                                                    <LockOpenIcon sx={{ fontSize: 60, mb: 2, opacity: 0.3 }} />
                                                    <Typography variant="body2" textAlign="center">
                                                        Upload an encoded image and click "Extract Hidden Message"<br />
                                                        to reveal the secret text hidden within.
                                                    </Typography>
                                                </Box>
                                            )}
                                        </Paper>
                                    </Box>

                                    {/* Stats Dashboard */}
                                    {showStats && analysisInfo && (
                                        <Slide direction="up" in={showStats}>
                                            <Box
                                                sx={{
                                                    mt: 3,
                                                    p: 3,
                                                    background: alpha('#1A1A1A', 0.8),
                                                    borderRadius: '16px',
                                                    border: `1px solid ${alpha('#009688', 0.3)}`
                                                }}
                                            >
                                                <Typography
                                                    variant="subtitle2"
                                                    sx={{
                                                        color: '#009688',
                                                        mb: 2,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 0.5,
                                                        fontWeight: 600
                                                    }}
                                                >
                                                    <AnalyticsIcon fontSize="small" />
                                                    Message Analysis
                                                </Typography>

                                                <Grid container spacing={2}>
                                                    <Grid item xs={4}>
                                                        <Paper
                                                            sx={{
                                                                p: 2,
                                                                background: alpha('#009688', 0.1),
                                                                borderRadius: '12px',
                                                                textAlign: 'center'
                                                            }}
                                                        >
                                                            <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7), display: 'block' }}>
                                                                Characters
                                                            </Typography>
                                                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                                                {analysisInfo.characters}
                                                            </Typography>
                                                        </Paper>
                                                    </Grid>
                                                    <Grid item xs={4}>
                                                        <Paper
                                                            sx={{
                                                                p: 2,
                                                                background: alpha('#4CAF50', 0.1),
                                                                borderRadius: '12px',
                                                                textAlign: 'center'
                                                            }}
                                                        >
                                                            <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7), display: 'block' }}>
                                                                Words
                                                            </Typography>
                                                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                                                {textAnalysis?.words || 0}
                                                            </Typography>
                                                        </Paper>
                                                    </Grid>
                                                    <Grid item xs={4}>
                                                        <Paper
                                                            sx={{
                                                                p: 2,
                                                                background: alpha('#FFFFFF', 0.1),
                                                                borderRadius: '12px',
                                                                textAlign: 'center'
                                                            }}
                                                        >
                                                            <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7), display: 'block' }}>
                                                                Lines
                                                            </Typography>
                                                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                                                {textAnalysis?.lines || 0}
                                                            </Typography>
                                                        </Paper>
                                                    </Grid>
                                                    <Grid item xs={12}>
                                                        <Paper
                                                            sx={{
                                                                p: 2,
                                                                background: alpha('#000000', 0.3),
                                                                borderRadius: '12px'
                                                            }}
                                                        >
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                                <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                                    Extraction Time
                                                                </Typography>
                                                                <Typography variant="body2" sx={{ color: '#009688', fontWeight: 600 }}>
                                                                    {analysisInfo.extractionTime}
                                                                </Typography>
                                                            </Box>
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                                <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                                    Content Type
                                                                </Typography>
                                                                <Typography variant="body2" sx={{ color: '#FFFFFF' }}>
                                                                    {analysisInfo.containsNumbers && analysisInfo.containsLetters
                                                                        ? 'Alphanumeric'
                                                                        : analysisInfo.containsSpecialChars
                                                                            ? 'Special Characters'
                                                                            : 'Text'}
                                                                </Typography>
                                                            </Box>
                                                        </Paper>
                                                    </Grid>
                                                </Grid>
                                            </Box>
                                        </Slide>
                                    )}

                                    {/* Security Info */}
                                    <Box
                                        sx={{
                                            mt: 3,
                                            p: 3,
                                            background: alpha('#009688', 0.05),
                                            borderRadius: '16px',
                                            border: `1px solid ${alpha('#009688', 0.2)}`
                                        }}
                                    >
                                        <Typography
                                            variant="subtitle2"
                                            sx={{
                                                color: '#FFFFFF',
                                                mb: 2,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1
                                            }}
                                        >
                                            <SecurityIcon sx={{ color: '#009688', fontSize: 20 }} />
                                            Decoding Process
                                        </Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <FiberManualRecordIcon sx={{ color: '#009688', fontSize: 8 }} />
                                                    <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                        Reads LSB bits
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <FiberManualRecordIcon sx={{ color: '#009688', fontSize: 8 }} />
                                                    <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                        Reconstructs message
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <FiberManualRecordIcon sx={{ color: '#009688', fontSize: 8 }} />
                                                    <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                        UTF-8 decoding
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <FiberManualRecordIcon sx={{ color: '#009688', fontSize: 8 }} />
                                                    <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                        No data stored
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Box>

                                    {/* Tips Card */}
                                    <Box
                                        sx={{
                                            mt: 2,
                                            p: 2,
                                            background: alpha('#4CAF50', 0.05),
                                            borderRadius: '12px',
                                            border: `1px solid ${alpha('#4CAF50', 0.2)}`
                                        }}
                                    >
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                color: alpha('#FFFFFF', 0.8),
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1
                                            }}
                                        >
                                            <WarningIcon sx={{ color: '#FF9800', fontSize: 16 }} />
                                            <strong>Note:</strong> Use the original encoded image without modifications for successful decoding
                                        </Typography>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grow>
                    </Grid>
                </Grid>
            </Container>

            {/* Zoom Dialog */}
            <Dialog
                open={zoomDialogOpen}
                onClose={handleZoomClose}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    sx: {
                        background: '#121212',
                        border: '1px solid #242424',
                        borderRadius: '20px'
                    }
                }}
            >
                <DialogTitle sx={{ color: '#FFFFFF', borderBottom: '1px solid #242424' }}>
                    Image Preview
                </DialogTitle>
                <DialogContent sx={{ background: '#0A0A0A', p: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {preview && (
                        <img
                            src={preview}
                            alt="Full Preview"
                            style={{
                                width: '100%',
                                height: 'auto',
                                maxHeight: '70vh',
                                objectFit: 'contain',
                                borderRadius: '8px'
                            }}
                        />
                    )}
                </DialogContent>
                <DialogActions sx={{ background: '#121212', borderTop: '1px solid #242424', p: 2 }}>
                    <Button onClick={handleZoomClose} sx={{ color: '#FFFFFF' }}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Copy Success Snackbar */}
            {textCopied && (
                <Box
                    sx={{
                        position: 'fixed',
                        bottom: 20,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: alpha('#4CAF50', 0.9),
                        color: 'white',
                        padding: '10px 20px',
                        borderRadius: '30px',
                        zIndex: 9999,
                        animation: 'slideInUp 0.3s ease',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                    }}
                >
                    <CheckCircleIcon fontSize="small" />
                    <Typography variant="body2">Message copied to clipboard!</Typography>
                </Box>
            )}

            <style>{`
                @keyframes slideInUp {
                    from {
                        opacity: 0;
                        transform: translate(-50%, 20px);
                    }
                    to {
                        opacity: 1;
                        transform: translate(-50%, 0);
                    }
                }
            `}</style>
        </Box>
    );
};

export default DecodePage;