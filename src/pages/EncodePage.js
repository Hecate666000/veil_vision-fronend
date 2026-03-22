import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    TextField,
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
    Divider,
    Tooltip,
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
    Info as InfoIcon,
    AccountCircle as AccountCircleIcon,
    Logout as LogoutIcon,
    Person as PersonIcon,
    Add as AddIcon,
    FiberManualRecord as FiberManualRecordIcon,
    KeyboardArrowDown as KeyboardArrowDownIcon,
    CheckCircleOutline as CheckCircleOutlineIcon,
    AutoAwesome as AutoAwesomeIcon,
    Speed as SpeedIcon,
    Storage as StorageIcon,
    Brush as BrushIcon,
    Description as DescriptionIcon,
    ContentCopy as ContentCopyIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { alpha } from '@mui/material/styles';
import JSZip from 'jszip';

const EncodePage = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [image, setImage] = useState(null);
    const [text, setText] = useState('');
    const [preview, setPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [checkingCapacity, setCheckingCapacity] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [encodedImage, setEncodedImage] = useState(null);
    const [encodedImageBlob, setEncodedImageBlob] = useState(null);
    const [imageInfo, setImageInfo] = useState(null);
    const [capacityInfo, setCapacityInfo] = useState(null);
    const [processingStep, setProcessingStep] = useState('');
    const [backendError, setBackendError] = useState('');
    const [zoomDialogOpen, setZoomDialogOpen] = useState(false);
    const [previewError, setPreviewError] = useState('');
    const [sizeComparison, setSizeComparison] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [userInitial, setUserInitial] = useState('');
    const [backgroundPosition, setBackgroundPosition] = useState({ x: 0, y: 0 });
    const [activeStep, setActiveStep] = useState(1);
    const [showStats, setShowStats] = useState(false);
    const [fileName, setFileName] = useState('');
    const [textCopied, setTextCopied] = useState(false);

    const fileInputRef = useRef(null);
    const wordFileInputRef = useRef(null);
    const imageNameRef = useRef('');
    const textAreaRef = useRef(null);

    // Check if user is authenticated
    useEffect(() => {
        if (!user) {
            navigate('/', {
                state: {
                    message: 'Please sign in to encode messages',
                    severity: 'warning'
                }
            });
        }
    }, [user, navigate]);

    // Set user initial when user changes
    useEffect(() => {
        if (user && user.userName) {
            setUserInitial(user.userName.charAt(0).toUpperCase());
        }
    }, [user]);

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

    // Check backend connection on mount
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
                if (response.ok) {
                    const data = await response.text();
                    console.log('Backend test response:', data);
                } else {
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

    // Update active step based on progress
    useEffect(() => {
        if (image && text.trim()) {
            setActiveStep(3);
        } else if (image) {
            setActiveStep(2);
        } else if (text.trim()) {
            setActiveStep(1);
        } else {
            setActiveStep(1);
        }
    }, [image, text]);

    // Extract text from Word XML
    const extractTextFromXML = (xml) => {
        const textMatches = xml.match(/<w:t[^>]*>(.*?)<\/w:t>/g) || [];
        let text = '';
        textMatches.forEach(match => {
            const content = match.replace(/<\/?w:t[^>]*>/g, '');
            text += content + ' ';
        });
        return text.replace(/\s+/g, ' ').trim();
    };

    // Word ֆայլի բեռնման ֆունկցիա
    const handleWordFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const fileExt = file.name.split('.').pop().toLowerCase();
        setFileName(file.name);

        if (fileExt === 'txt') {
            // Handle text files
            setUploadingFile(true);
            setError('');

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const content = e.target.result;
                    setText(content);
                    setSuccess(`Text loaded from ${file.name} (${content.length} characters)`);
                } catch (error) {
                    console.error('Error reading file:', error);
                    setError('Failed to read file. Please try again.');
                } finally {
                    setUploadingFile(false);
                    if (wordFileInputRef.current) {
                        wordFileInputRef.current.value = '';
                    }
                }
            };
            reader.onerror = () => {
                setError('Error reading file');
                setUploadingFile(false);
            };
            reader.readAsText(file);
        }
        else if (fileExt === 'docx') {
            // Handle .docx files
            setUploadingFile(true);
            setError('');

            const zip = new JSZip();

            file.arrayBuffer()
                .then(buffer => zip.loadAsync(buffer))
                .then(zip => {
                    // Get the main document content
                    const docFile = zip.file("word/document.xml");
                    if (!docFile) {
                        throw new Error("Invalid .docx file: missing document.xml");
                    }
                    return docFile.async("string");
                })
                .then(xml => {
                    // Extract text from XML
                    const extractedText = extractTextFromXML(xml);
                    setText(extractedText);
                    setSuccess(`Text loaded from ${file.name} (${extractedText.length} characters)`);
                })
                .catch(error => {
                    console.error('Error parsing docx:', error);
                    setError('Failed to parse .docx file. Please make sure it\'s a valid Word document.');
                })
                .finally(() => {
                    setUploadingFile(false);
                    if (wordFileInputRef.current) {
                        wordFileInputRef.current.value = '';
                    }
                });
        }
        else {
            setError('Please upload a valid text file (.txt) or Word document (.docx)');
        }
    };

    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Check if it's an image
        if (!file.type.startsWith('image/')) {
            setError('Please upload an image file (JPG, PNG, BMP, GIF)');
            return;
        }

        // Check file size (max 50MB as per backend config)
        if (file.size > 50 * 1024 * 1024) {
            setError('Image size should be less than 50MB');
            return;
        }

        setImage(file);
        imageNameRef.current = file.name;

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result);
        };
        reader.readAsDataURL(file);

        // Reset states
        setEncodedImage(null);
        setEncodedImageBlob(null);
        setImageInfo(null);
        setCapacityInfo(null);
        setError('');
        setSuccess('');
        setPreviewError('');
        setSizeComparison(null);

        // Get image info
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
                fileSizeBytes: file.size,
                pixels: img.width * img.height,
                maxCapacity: Math.floor((img.width * img.height * 3) / 8) - 100 // Approximate capacity in chars
            });
        };
        img.src = URL.createObjectURL(file);
    };

    const handleTextChange = (event) => {
        setText(event.target.value);
        setError('');

        // Check capacity if we have an image
        if (image && event.target.value.trim()) {
            checkCapacityDebounced();
        }
    };

    const checkCapacityDebounced = () => {
        if (checkingCapacity) return;

        // Simple debounce
        setTimeout(() => {
            if (image && text.trim()) {
                checkCapacity();
            }
        }, 500);
    };

    const checkCapacity = async () => {
        if (!image || !text.trim()) return;

        setCheckingCapacity(true);
        setProcessingStep('Checking image capacity...');

        try {
            const formData = new FormData();
            formData.append('image', image);
            formData.append('text', text);

            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Authentication required. Please login again.');
            }

            const response = await fetch('http://localhost:8080/api/public/image-encryption/check-capacity', {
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
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setCapacityInfo(data);

            if (!data.canHide) {
                setError(data.message || 'Image may not have enough capacity');
            } else {
                setError('');
            }
        } catch (error) {
            console.error('Error checking capacity:', error);
            setError(error.message || 'Failed to check capacity. Please try again.');
        } finally {
            setCheckingCapacity(false);
            setProcessingStep('');
        }
    };

    const handleEncode = async () => {
        if (!image) {
            setError('Please select an image first');
            return;
        }

        if (!text.trim()) {
            setError('Please enter text to hide');
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');
        setProcessingStep('Preparing image and text...');
        setPreviewError('');
        setSizeComparison(null);

        try {
            const formData = new FormData();
            formData.append('image', image);
            formData.append('text', text);

            setProcessingStep('Encoding text into image using LSB algorithm...');

            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Authentication required. Please login again.');
            }

            const response = await fetch('http://localhost:8080/api/public/image-encryption/hide-text', {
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
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                // Calculate size comparison
                const originalSize = image.size;
                const encodedSize = (data.encryptedImageBase64.length * 3) / 4;
                const sizeRatio = (encodedSize / originalSize).toFixed(2);

                setSuccess(`Text successfully hidden in image!`);
                setEncodedImage(data.encryptedImageBase64);

                // Create blob from base64
                const byteCharacters = atob(data.encryptedImageBase64);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: 'image/png' });
                setEncodedImageBlob(blob);

                setSizeComparison({
                    original: originalSize,
                    encoded: encodedSize,
                    ratio: sizeRatio,
                    format: data.imageFormat
                });

                setShowStats(true);

                console.log('Encoding successful:', {
                    textLength: data.originalTextLength,
                    imageFormat: data.imageFormat,
                    success: data.success,
                    sizeComparison: {
                        original: formatFileSize(originalSize),
                        encoded: formatFileSize(encodedSize),
                        ratio: sizeRatio
                    }
                });
            } else {
                throw new Error(data.message || 'Encoding failed');
            }
        } catch (error) {
            console.error('Encoding error:', error);
            setError(error.message || 'Failed to hide text in image. Please try again.');
        } finally {
            setLoading(false);
            setProcessingStep('');
        }
    };

    const handleDownload = async () => {
        if (!encodedImage) {
            setError('No encoded image to download');
            return;
        }

        setProcessingStep('Preparing download...');

        try {
            // Use the blob if available, otherwise create from base64
            let blob;
            if (encodedImageBlob) {
                blob = encodedImageBlob;
            } else {
                const byteCharacters = atob(encodedImage);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                blob = new Blob([byteArray], { type: 'image/png' });
            }

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;

            // Use original filename with prefix
            const originalName = imageNameRef.current || 'image';
            const extension = originalName.split('.').pop() || 'png';
            const baseName = originalName.replace(`.${extension}`, '');

            // Determine file extension based on format
            let fileExtension = 'png';
            if (sizeComparison && sizeComparison.format === 'jpg') {
                fileExtension = 'jpg';
            }

            link.setAttribute('download', `encoded_${baseName || 'image'}.${fileExtension}`);

            document.body.appendChild(link);
            link.click();
            link.remove();

            // Clean up URL object
            window.URL.revokeObjectURL(url);

            setSuccess('Image downloaded successfully!');
        } catch (error) {
            console.error('Download error:', error);
            setError('Failed to download image. Please try again or save the image manually from the preview.');
        } finally {
            setProcessingStep('');
        }
    };

    const handleCopyText = () => {
        if (text) {
            navigator.clipboard.writeText(text)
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

    const handleReset = () => {
        setImage(null);
        setText('');
        setPreview('');
        setEncodedImage(null);
        setEncodedImageBlob(null);
        setImageInfo(null);
        setCapacityInfo(null);
        setError('');
        setSuccess('');
        setPreviewError('');
        setSizeComparison(null);
        setShowStats(false);
        setFileName('');
        setTextCopied(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        if (wordFileInputRef.current) {
            wordFileInputRef.current.value = '';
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
        setPreviewError('Failed to load encoded image. The image data might be corrupted.');
    };

    const getTextStats = () => {
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const lines = text.split('\n').length;
        return { words, lines };
    };

    const textStats = getTextStats();

    // User profile menu handlers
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

    // Show loading while checking authentication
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
                
                @keyframes shimmer {
                    0% { background-position: -1000px 0; }
                    100% { background-position: 1000px 0; }
                }
                
                @keyframes glow {
                    0%, 100% { box-shadow: 0 0 20px ${alpha('#009688', 0.3)}; }
                    50% { box-shadow: 0 0 40px ${alpha('#4CAF50', 0.5)}; }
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
                                <LockIcon sx={{ color: 'white', fontSize: 24 }} />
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
                                sx={{
                                    fontWeight: 500,
                                    fontSize: '16px',
                                    color: '#4CAF50',
                                    borderBottom: '2px solid #4CAF50',
                                    borderRadius: 0,
                                    pb: 1
                                }}
                            >
                                Encode
                            </Button>
                            <Button
                                color="inherit"
                                onClick={() => navigate('/decode')}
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
                            ) : (
                                <>
                                    <Button
                                        onClick={() => navigate('/login')}
                                        sx={{
                                            fontWeight: 500,
                                            fontSize: '16px',
                                            color: '#FFFFFF',
                                            '&:hover': {
                                                backgroundColor: alpha('#FFFFFF', 0.1)
                                            }
                                        }}
                                    >
                                        Sign In
                                    </Button>
                                    <Button
                                        variant="contained"
                                        onClick={() => navigate('/signup')}
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: '16px',
                                            padding: '12px 24px',
                                            borderRadius: '12px',
                                            background: 'linear-gradient(135deg, #009688 0%, #4CAF50 100%)',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #008577 0%, #45a049 100%)',
                                                transform: 'translateY(-2px)',
                                                boxShadow: `0 8px 25px ${alpha('#009688', 0.4)}`
                                            },
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        Get Started
                                    </Button>
                                </>
                            )}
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
                            <LockIcon sx={{ fontSize: 40, color: 'white' }} />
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
                        Encode Secret Message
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
                        Hide your confidential text messages inside images using advanced LSB steganography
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
                        { step: 1, label: 'Enter Text', icon: <TextFieldsIcon /> },
                        { step: 2, label: 'Upload Image', icon: <ImageIcon /> },
                        { step: 3, label: 'Encode & Download', icon: <DownloadIcon /> }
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
                    {/* Left Column - Input Section */}
                    <Grid item xs={12} md={6}>
                        <Grow in={true} timeout={500}>
                            <Card
                                sx={{
                                    background: alpha('#121212', 0.95),
                                    border: `1px solid ${alpha('#FFFFFF', 0.1)}`,
                                    borderRadius: '24px',
                                    backdropFilter: 'blur(10px)',
                                    height: '100%',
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
                                    {/* Step 1: Enter Text */}
                                    <Box sx={{ mb: 4 }}>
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
                                                Enter Your Secret Text
                                            </Typography>
                                            {text && (
                                                <Chip
                                                    icon={<CheckCircleIcon sx={{ fontSize: 16 }} />}
                                                    label="Ready"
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

                                        {/* Word File Upload Button */}
                                        <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                            {text && (
                                                <Tooltip title={textCopied ? "Copied!" : "Copy to clipboard"}>
                                                    <IconButton
                                                        onClick={handleCopyText}
                                                        size="small"
                                                        sx={{
                                                            color: textCopied ? '#4CAF50' : '#009688',
                                                            border: `1px solid ${alpha('#009688', 0.5)}`,
                                                            '&:hover': {
                                                                backgroundColor: alpha('#009688', 0.1)
                                                            }
                                                        }}
                                                    >
                                                        <ContentCopyIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                            <input
                                                ref={wordFileInputRef}
                                                type="file"
                                                accept=".txt,.docx"
                                                onChange={handleWordFileUpload}
                                                style={{ display: 'none' }}
                                                id="word-file-upload"
                                            />
                                            <label htmlFor="word-file-upload">
                                                <Button
                                                    component="span"
                                                    variant="outlined"
                                                    startIcon={uploadingFile ? <CircularProgress size={20} /> : <DescriptionIcon />}
                                                    disabled={uploadingFile}
                                                    sx={{
                                                        borderColor: alpha('#009688', 0.5),
                                                        color: '#009688',
                                                        '&:hover': {
                                                            borderColor: '#009688',
                                                            backgroundColor: alpha('#009688', 0.1)
                                                        }
                                                    }}
                                                >
                                                    {uploadingFile ? 'Loading...' : 'Upload Word File'}
                                                </Button>
                                            </label>
                                        </Box>

                                        <TextField
                                            fullWidth
                                            multiline
                                            rows={6}
                                            value={text}
                                            onChange={handleTextChange}
                                            placeholder="Type your confidential message here or upload a Word document..."
                                            variant="outlined"
                                            inputRef={textAreaRef}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    background: alpha('#1A1A1A', 0.8),
                                                    color: '#FFFFFF',
                                                    borderRadius: '16px',
                                                    fontSize: '16px',
                                                    lineHeight: 1.6,
                                                    '&:hover .MuiOutlinedInput-notchedOutline': {
                                                        borderColor: '#009688'
                                                    },
                                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                        borderColor: '#4CAF50',
                                                        borderWidth: '2px'
                                                    }
                                                },
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: alpha('#FFFFFF', 0.1)
                                                }
                                            }}
                                        />

                                        <Box
                                            sx={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                mt: 2
                                            }}
                                        >
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    color: alpha('#FFFFFF', 0.5),
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 0.5
                                                }}
                                            >
                                                <TextFieldsIcon sx={{ fontSize: 14 }} />
                                                {text.length}/100000 characters
                                            </Typography>

                                            {text && (
                                                <Tooltip title="Text Statistics">
                                                    <Chip
                                                        icon={<InfoIcon sx={{ fontSize: 14 }} />}
                                                        label={`${textStats.words} words • ${textStats.lines} lines`}
                                                        size="small"
                                                        sx={{
                                                            bgcolor: alpha('#009688', 0.2),
                                                            color: '#009688',
                                                            fontSize: '11px'
                                                        }}
                                                    />
                                                </Tooltip>
                                            )}
                                        </Box>
                                        {fileName && (
                                            <Typography variant="caption" sx={{ color: alpha('#4CAF50', 0.8), mt: 1, display: 'block' }}>
                                                Loaded: {fileName}
                                            </Typography>
                                        )}
                                    </Box>

                                    {/* Step 2: Upload Image */}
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
                                                    bgcolor: activeStep >= 2 ? '#009688' : alpha('#FFFFFF', 0.1),
                                                    color: 'white',
                                                    width: 40,
                                                    height: 40,
                                                    fontSize: '18px',
                                                    fontWeight: 'bold'
                                                }}
                                            >
                                                2
                                            </Avatar>
                                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                                Upload Image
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
                                                Supports JPG, PNG, BMP, GIF (Max 50MB)
                                            </Typography>

                                            {image && (
                                                <Chip
                                                    icon={<ImageIcon />}
                                                    label={image.name}
                                                    onDelete={() => {
                                                        setImage(null);
                                                        setPreview('');
                                                        setImageInfo(null);
                                                        setCapacityInfo(null);
                                                    }}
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
                                                                    Estimated Capacity
                                                                </Typography>
                                                                <Typography variant="body2" sx={{ color: '#4CAF50', fontWeight: 600 }}>
                                                                    ~{Math.floor(imageInfo.pixels * 3 / 8 / 1000)}KB
                                                                </Typography>
                                                            </Box>
                                                        </Grid>
                                                    </Grid>
                                                </Box>
                                            </Zoom>
                                        )}

                                        {/* Capacity Check */}
                                        {capacityInfo && (
                                            <Fade in={!!capacityInfo}>
                                                <Alert
                                                    severity={capacityInfo.canHide ? 'success' : 'warning'}
                                                    icon={capacityInfo.canHide ? <CheckCircleIcon /> : <ErrorIcon />}
                                                    sx={{
                                                        mt: 3,
                                                        borderRadius: '12px',
                                                        bgcolor: capacityInfo.canHide ? alpha('#4CAF50', 0.1) : alpha('#ff9800', 0.1),
                                                        color: '#FFFFFF',
                                                        border: `1px solid ${capacityInfo.canHide ? '#4CAF50' : '#ff9800'}`
                                                    }}
                                                >
                                                    <Typography variant="body2" fontWeight="bold">
                                                        {capacityInfo.message}
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ display: 'block', mt: 0.5, opacity: 0.8 }}>
                                                        Text length: {capacityInfo.textLength} characters
                                                        {imageInfo?.maxCapacity && ` • Max capacity: ~${imageInfo.maxCapacity} chars`}
                                                    </Typography>
                                                </Alert>
                                            </Fade>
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
                                                        ORIGINAL
                                                    </Box>
                                                </Paper>
                                            </Box>
                                        )}
                                    </Box>

                                    {/* Encode and Reset Buttons - Side by side with 60/40 ratio */}
                                    <Box sx={{ display: 'flex', gap: 2, mt: 4, width: '100%' }}>
                                        <Button
                                            variant="contained"
                                            onClick={handleEncode}
                                            disabled={loading || !image || !text.trim()}
                                            startIcon={loading ? <CircularProgress size={20} sx={{ color: '#FFFFFF' }} /> : <AutoAwesomeIcon />}
                                            sx={{
                                                flex: 1.5, // 60% of the space (1.5/2.5 = 0.6)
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
                                            {loading ? 'Encoding...' : '🔒 Hide Text in Image'}
                                        </Button>

                                        <Button
                                            variant="outlined"
                                            onClick={handleReset}
                                            disabled={loading}
                                            sx={{
                                                flex: 1, // 40% of the space (1/2.5 = 0.4)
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
                    </Grid>

                    {/* Right Column - Preview & Results */}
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
                                            3
                                        </Avatar>
                                        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                            Results & Download
                                        </Typography>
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

                                    {/* Image Previews */}
                                    <Grid container spacing={3}>
                                        {/* Original Image Preview */}
                                        <Grid item xs={6}>
                                            <Typography variant="subtitle2" sx={{ color: alpha('#FFFFFF', 0.7), mb: 1, fontSize: '13px' }}>
                                                Original Image
                                            </Typography>
                                            <Paper
                                                sx={{
                                                    height: 200,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    background: alpha('#1A1A1A', 0.8),
                                                    borderRadius: '16px',
                                                    overflow: 'hidden',
                                                    border: `1px solid ${alpha('#FFFFFF', 0.1)}`,
                                                    position: 'relative'
                                                }}
                                            >
                                                {preview ? (
                                                    <>
                                                        <img
                                                            src={preview}
                                                            alt="Original"
                                                            style={{
                                                                width: '100%',
                                                                height: '100%',
                                                                objectFit: 'contain'
                                                            }}
                                                        />
                                                        <Box
                                                            sx={{
                                                                position: 'absolute',
                                                                bottom: 8,
                                                                left: 8,
                                                                background: alpha('#000000', 0.7),
                                                                color: 'white',
                                                                padding: '4px 8px',
                                                                borderRadius: '4px',
                                                                fontSize: '10px',
                                                                fontWeight: 'bold'
                                                            }}
                                                        >
                                                            ORIGINAL
                                                        </Box>
                                                    </>
                                                ) : (
                                                    <Box sx={{ textAlign: 'center', p: 2 }}>
                                                        <ImageIcon sx={{ fontSize: 48, color: alpha('#FFFFFF', 0.2), mb: 1 }} />
                                                        <Typography variant="body2" sx={{ color: alpha('#FFFFFF', 0.5) }}>
                                                            No image
                                                        </Typography>
                                                    </Box>
                                                )}
                                            </Paper>
                                        </Grid>

                                        {/* Encoded Image Preview */}
                                        <Grid item xs={6}>
                                            <Typography variant="subtitle2" sx={{ color: alpha('#FFFFFF', 0.7), mb: 1, fontSize: '13px' }}>
                                                Encoded Image
                                            </Typography>
                                            <Paper
                                                sx={{
                                                    height: 200,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    background: alpha('#1A1A1A', 0.8),
                                                    borderRadius: '16px',
                                                    overflow: 'hidden',
                                                    position: 'relative',
                                                    border: `1px solid ${encodedImage ? alpha('#4CAF50', 0.3) : alpha('#FFFFFF', 0.1)}`
                                                }}
                                            >
                                                {encodedImage ? (
                                                    <>
                                                        <img
                                                            src={`data:image/${sizeComparison?.format === 'jpg' ? 'jpeg' : 'png'};base64,${encodedImage}`}
                                                            alt="Encoded"
                                                            onError={handleImageError}
                                                            style={{
                                                                width: '100%',
                                                                height: '100%',
                                                                objectFit: 'contain'
                                                            }}
                                                        />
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
                                                                top: 8,
                                                                left: 8,
                                                                background: alpha('#4CAF50', 0.9),
                                                                color: 'white',
                                                                padding: '2px 6px',
                                                                borderRadius: '4px',
                                                                fontSize: '9px',
                                                                fontWeight: 'bold'
                                                            }}
                                                        >
                                                            ✓ HIDDEN
                                                        </Box>
                                                    </>
                                                ) : (
                                                    <Box sx={{ textAlign: 'center', p: 2 }}>
                                                        <LockIcon sx={{ fontSize: 48, color: alpha('#FFFFFF', 0.2), mb: 1 }} />
                                                        <Typography variant="body2" sx={{ color: alpha('#FFFFFF', 0.5) }}>
                                                            Encoded image
                                                        </Typography>
                                                    </Box>
                                                )}
                                            </Paper>
                                        </Grid>
                                    </Grid>

                                    {/* Visual Comparison Note */}
                                    {encodedImage && preview && (
                                        <Zoom in={true}>
                                            <Box
                                                sx={{
                                                    mt: 3,
                                                    p: 2,
                                                    background: alpha('#009688', 0.1),
                                                    borderRadius: '12px',
                                                    border: `1px solid ${alpha('#4CAF50', 0.3)}`,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 2
                                                }}
                                            >
                                                <CheckCircleOutlineIcon sx={{ color: '#4CAF50', fontSize: 28 }} />
                                                <Box>
                                                    <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                                        Perfect! Both images look identical
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                        Your secret message is completely invisible to the naked eye
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </Zoom>
                                    )}

                                    {/* Stats Dashboard */}
                                    {showStats && sizeComparison && (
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
                                                    <SpeedIcon fontSize="small" />
                                                    Encoding Statistics
                                                </Typography>

                                                <Grid container spacing={2}>
                                                    <Grid item xs={6}>
                                                        <Paper
                                                            sx={{
                                                                p: 2,
                                                                background: alpha('#009688', 0.1),
                                                                borderRadius: '12px',
                                                                textAlign: 'center'
                                                            }}
                                                        >
                                                            <StorageIcon sx={{ color: '#009688', fontSize: 24, mb: 1 }} />
                                                            <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7), display: 'block' }}>
                                                                Original Size
                                                            </Typography>
                                                            <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                                                {formatFileSize(sizeComparison.original)}
                                                            </Typography>
                                                        </Paper>
                                                    </Grid>
                                                    <Grid item xs={6}>
                                                        <Paper
                                                            sx={{
                                                                p: 2,
                                                                background: alpha('#4CAF50', 0.1),
                                                                borderRadius: '12px',
                                                                textAlign: 'center'
                                                            }}
                                                        >
                                                            <DownloadIcon sx={{ color: '#4CAF50', fontSize: 24, mb: 1 }} />
                                                            <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7), display: 'block' }}>
                                                                Encoded Size
                                                            </Typography>
                                                            <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                                                {formatFileSize(sizeComparison.encoded)}
                                                            </Typography>
                                                        </Paper>
                                                    </Grid>
                                                    <Grid item xs={12}>
                                                        <Paper
                                                            sx={{
                                                                p: 2,
                                                                background: alpha('#FFFFFF', 0.05),
                                                                borderRadius: '12px'
                                                            }}
                                                        >
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                                <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                                    Size Ratio
                                                                </Typography>
                                                                <Typography variant="body2" sx={{
                                                                    color: parseFloat(sizeComparison.ratio) <= 1.5 ? '#4CAF50' : '#FF9800',
                                                                    fontWeight: 600
                                                                }}>
                                                                    {sizeComparison.ratio}x
                                                                </Typography>
                                                            </Box>
                                                            <LinearProgress
                                                                variant="determinate"
                                                                value={Math.min(100, (sizeComparison.encoded / sizeComparison.original) * 100)}
                                                                sx={{
                                                                    height: 8,
                                                                    borderRadius: 4,
                                                                    bgcolor: alpha('#FFFFFF', 0.1),
                                                                    '& .MuiLinearProgress-bar': {
                                                                        background: parseFloat(sizeComparison.ratio) <= 1.5
                                                                            ? 'linear-gradient(90deg, #009688, #4CAF50)'
                                                                            : 'linear-gradient(90deg, #FF9800, #f44336)'
                                                                    }
                                                                }}
                                                            />
                                                            <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.5), display: 'block', mt: 1 }}>
                                                                Format: {sizeComparison.format?.toUpperCase() || 'PNG'}
                                                            </Typography>
                                                        </Paper>
                                                    </Grid>
                                                </Grid>
                                            </Box>
                                        </Slide>
                                    )}

                                    {/* Hidden Message Preview */}
                                    {text && (
                                        <Box sx={{ mt: 3, p: 3, background: alpha('#1A1A1A', 0.8), borderRadius: '16px' }}>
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
                                                <TextFieldsIcon fontSize="small" />
                                                Hidden Message Preview
                                            </Typography>
                                            <Paper
                                                sx={{
                                                    p: 2,
                                                    background: alpha('#000000', 0.3),
                                                    borderRadius: '12px',
                                                    maxHeight: 100,
                                                    overflow: 'auto',
                                                    borderLeft: `3px solid #4CAF50`
                                                }}
                                            >
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        color: alpha('#FFFFFF', 0.9),
                                                        fontStyle: 'italic',
                                                        fontSize: '14px',
                                                        lineHeight: 1.6,
                                                        whiteSpace: 'pre-wrap'
                                                    }}
                                                >
                                                    {text.length > 150 ? text.substring(0, 150) + '...' : text}
                                                </Typography>
                                            </Paper>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                                                <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.5) }}>
                                                    {text.length} characters
                                                </Typography>
                                                <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.5) }}>
                                                    {textStats.words} words
                                                </Typography>
                                            </Box>
                                        </Box>
                                    )}

                                    {/* Download Button - Changed to Green */}
                                    {encodedImage && (
                                        <Fade in={!!encodedImage}>
                                            <Box sx={{ mt: 3 }}>
                                                <Button
                                                    fullWidth
                                                    variant="contained"
                                                    onClick={handleDownload}
                                                    startIcon={<DownloadIcon />}
                                                    sx={{
                                                        py: 2,
                                                        background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
                                                        borderRadius: '16px',
                                                        fontSize: '16px',
                                                        fontWeight: 600,
                                                        textTransform: 'none',
                                                        boxShadow: `0 10px 30px ${alpha('#4CAF50', 0.3)}`,
                                                        '&:hover': {
                                                            background: 'linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%)',
                                                            transform: 'translateY(-2px)',
                                                            boxShadow: `0 15px 40px ${alpha('#4CAF50', 0.4)}`
                                                        }
                                                    }}
                                                >
                                                    Download Encoded Image
                                                </Button>
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        color: alpha('#FFFFFF', 0.5),
                                                        display: 'block',
                                                        textAlign: 'center',
                                                        mt: 2,
                                                        fontSize: '12px'
                                                    }}
                                                >
                                                    This image contains your hidden message but looks completely normal
                                                </Typography>
                                            </Box>
                                        </Fade>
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
                                            LSB Steganography Technology
                                        </Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <FiberManualRecordIcon sx={{ color: '#009688', fontSize: 8 }} />
                                                    <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                        Zero visual changes
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <FiberManualRecordIcon sx={{ color: '#009688', fontSize: 8 }} />
                                                    <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                        Military-grade security
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <FiberManualRecordIcon sx={{ color: '#009688', fontSize: 8 }} />
                                                    <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                        UTF-8 support
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <FiberManualRecordIcon sx={{ color: '#009688', fontSize: 8 }} />
                                                    <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.7) }}>
                                                        Real-time processing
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
                                            <BrushIcon sx={{ color: '#4CAF50', fontSize: 16 }} />
                                            <strong>Pro Tip:</strong> Use PNG format for best results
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
                    {encodedImage ? (
                        <img
                            src={`data:image/${sizeComparison?.format === 'jpg' ? 'jpeg' : 'png'};base64,${encodedImage}`}
                            alt="Encoded Full View"
                            style={{
                                width: '100%',
                                height: 'auto',
                                maxHeight: '70vh',
                                objectFit: 'contain',
                                borderRadius: '8px'
                            }}
                        />
                    ) : preview ? (
                        <img
                            src={preview}
                            alt="Preview"
                            style={{
                                width: '100%',
                                height: 'auto',
                                maxHeight: '70vh',
                                objectFit: 'contain',
                                borderRadius: '8px'
                            }}
                        />
                    ) : null}
                </DialogContent>
                <DialogActions sx={{ background: '#121212', borderTop: '1px solid #242424', p: 2 }}>
                    <Button onClick={handleZoomClose} sx={{ color: '#FFFFFF' }}>
                        Close
                    </Button>
                    {encodedImage && (
                        <Button
                            onClick={handleDownload}
                            variant="contained"
                            sx={{
                                background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%)'
                                }
                            }}
                        >
                            Download
                        </Button>
                    )}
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
                    <Typography variant="body2">Text copied to clipboard!</Typography>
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

export default EncodePage;