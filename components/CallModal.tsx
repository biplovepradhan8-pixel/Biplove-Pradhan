import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Contact, CallType } from '../types';
import DraggableYouTubePlayer from './DraggableYouTubePlayer';

interface CallModalProps {
    contact: Contact;
    type: CallType;
    onClose: () => void;
}

const CallModal: React.FC<CallModalProps> = ({ contact, type, onClose }) => {
    const [status, setStatus] = useState<'calling' | 'active' | 'ended'>('calling');
    const [timer, setTimer] = useState(0);
    const [isMuted, setMuted] = useState(false);
    const [isVideoOff, setVideoOff] = useState(type === 'audio');
    const [isScreenSharing, setScreenSharing] = useState(false);
    const [youtubeVideoId, setYoutubeVideoId] = useState<string | null>(null);
    const [youtubeInput, setYoutubeInput] = useState('');
    const [showYoutubeInput, setShowYoutubeInput] = useState(false);

    const userVideoRef = useRef<HTMLVideoElement>(null);
    const screenShareVideoRef = useRef<HTMLVideoElement>(null);
    const cameraStreamRef = useRef<MediaStream | null>(null);
    const screenStreamRef = useRef<MediaStream | null>(null);

    useEffect(() => {
        const getCameraMedia = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: type === 'video',
                    audio: true,
                });
                cameraStreamRef.current = stream;
                if (userVideoRef.current) {
                    userVideoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing media devices.", err);
                onClose();
            }
        };

        getCameraMedia();
        
        const callTimeout = setTimeout(() => setStatus('active'), 3000);
        
        return () => {
            clearTimeout(callTimeout);
            cameraStreamRef.current?.getTracks().forEach(track => track.stop());
            screenStreamRef.current?.getTracks().forEach(track => track.stop());
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type]);

    useEffect(() => {
        if (status === 'active') {
            const interval = setInterval(() => {
                setTimer(prev => prev + 1);
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [status]);
    
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    const handleToggleMute = () => {
        if (cameraStreamRef.current) {
            cameraStreamRef.current.getAudioTracks().forEach(track => track.enabled = !track.enabled);
            setMuted(!isMuted);
        }
    };

    const handleToggleVideo = () => {
        if (cameraStreamRef.current && type === 'video') {
            cameraStreamRef.current.getVideoTracks().forEach(track => track.enabled = !track.enabled);
            setVideoOff(!isVideoOff);
        }
    };

    const stopScreenShare = useCallback(() => {
        screenStreamRef.current?.getTracks().forEach(track => track.stop());
        screenStreamRef.current = null;
        setScreenSharing(false);
    }, []);

    const handleToggleScreenShare = async () => {
        if (isScreenSharing) {
            stopScreenShare();
        } else {
            try {
                const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
                stream.getVideoTracks()[0].addEventListener('ended', stopScreenShare);
                screenStreamRef.current = stream;
                if (screenShareVideoRef.current) {
                    screenShareVideoRef.current.srcObject = stream;
                }
                setScreenSharing(true);
            } catch (err) {
                console.error("Error starting screen share.", err);
            }
        }
    };
    
    const handleEndCall = () => {
        setStatus('ended');
        setTimeout(onClose, 1000);
    };

    const handlePlayYouTube = () => {
        const videoId = parseYoutubeUrl(youtubeInput);
        if (videoId) {
            setYoutubeVideoId(videoId);
            setYoutubeInput('');
            setShowYoutubeInput(false);
        } else {
            alert('Invalid YouTube URL');
        }
    };

    const parseYoutubeUrl = (url: string) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };


    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-90 flex flex-col items-center justify-center z-50 text-white">
            <div className="relative w-full h-full flex flex-col items-center justify-center p-4">
                {/* Main View: Screen share or Contact avatar */}
                <div className="absolute inset-0">
                    {isScreenSharing ? (
                        <video ref={screenShareVideoRef} autoPlay className="w-full h-full object-contain" />
                    ) : (
                        <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover blur-sm opacity-50" />
                    )}
                </div>
                
                {!isScreenSharing && (
                    <div className="relative z-10 flex flex-col items-center text-center">
                        <img src={contact.avatar} alt={contact.name} className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-lg" />
                        <h2 className="text-3xl font-bold mt-4">{contact.name}</h2>
                    </div>
                )}
                 <p className="relative z-10 mt-2 text-lg">
                    {status === 'calling' && 'Calling...'}
                    {status === 'active' && formatTime(timer)}
                    {status === 'ended' && 'Call Ended'}
                </p>
                
                {/* User Video Preview */}
                {type === 'video' && (
                    <div className="absolute bottom-4 right-4 w-32 h-48 md:w-40 md:h-56 rounded-lg overflow-hidden shadow-2xl z-20 border-2 border-white">
                        <video ref={userVideoRef} autoPlay muted playsInline className={`w-full h-full object-cover transition-opacity duration-300 ${isVideoOff ? 'opacity-0' : 'opacity-100'}`} />
                        {isVideoOff && <div className="absolute inset-0 bg-black flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg></div>}
                    </div>
                )}

                {youtubeVideoId && <DraggableYouTubePlayer videoId={youtubeVideoId} onClose={() => setYoutubeVideoId(null)} />}
                
                {/* YouTube Input */}
                {showYoutubeInput && (
                     <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center space-x-2 bg-gray-800 p-2 rounded-lg">
                        <input 
                            type="text" 
                            value={youtubeInput}
                            onChange={(e) => setYoutubeInput(e.target.value)}
                            placeholder="Paste YouTube URL"
                            className="bg-gray-700 text-white px-3 py-1 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button onClick={handlePlayYouTube} className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-600">Play</button>
                    </div>
                )}
                
                {/* Controls */}
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex items-center space-x-4 bg-gray-800 bg-opacity-50 p-3 rounded-full">
                     <button onClick={() => setShowYoutubeInput(!showYoutubeInput)} className={`p-4 rounded-full transition-colors duration-200 ${showYoutubeInput ? 'bg-red-500' : 'bg-gray-600 bg-opacity-70'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
                    </button>
                     <button onClick={handleToggleScreenShare} className={`p-4 rounded-full transition-colors duration-200 ${isScreenSharing ? 'bg-blue-500' : 'bg-gray-600 bg-opacity-70'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </button>
                    {type === 'video' && (
                        <button onClick={handleToggleVideo} className={`p-4 rounded-full transition-colors duration-200 ${isVideoOff ? 'bg-gray-600' : 'bg-gray-800 bg-opacity-50'}`}>
                           { isVideoOff ? <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg> : <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg> }
                        </button>
                    )}
                    <button onClick={handleToggleMute} className={`p-4 rounded-full transition-colors duration-200 ${isMuted ? 'bg-gray-600' : 'bg-gray-800 bg-opacity-50'}`}>
                        { isMuted ? <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" clipRule="evenodd" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg> : <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg> }
                    </button>
                    <button onClick={handleEndCall} className="p-4 bg-red-500 rounded-full hover:bg-red-600 transition-colors duration-200">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CallModal;
