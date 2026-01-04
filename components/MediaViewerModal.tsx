
import React from 'react';

interface MediaViewerModalProps {
    content: {
        src: string;
        type: 'image' | 'video';
    };
    onClose: () => void;
}

const MediaViewerModal: React.FC<MediaViewerModalProps> = ({ content, onClose }) => {

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={handleBackdropClick}
        >
            <div className="relative max-w-4xl max-h-[90vh] w-full h-full flex items-center justify-center">
                {content.type === 'image' && (
                    <img 
                        src={content.src} 
                        alt="Media content" 
                        className="max-w-full max-h-full object-contain rounded-lg"
                    />
                )}
                {content.type === 'video' && (
                    <video 
                        src={content.src} 
                        controls 
                        autoPlay 
                        className="max-w-full max-h-full object-contain rounded-lg"
                    />
                )}
                 <button 
                    onClick={onClose} 
                    className="absolute top-0 right-0 -mt-2 -mr-2 md:-mt-4 md:-mr-4 bg-gray-800 text-white rounded-full p-2 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-white"
                    aria-label="Close media viewer"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

export default MediaViewerModal;
