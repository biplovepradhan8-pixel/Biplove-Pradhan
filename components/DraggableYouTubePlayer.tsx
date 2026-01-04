
import React, { useEffect, useRef, useState, useCallback } from 'react';

interface DraggableYouTubePlayerProps {
    videoId: string;
    onClose: () => void;
}

const DraggableYouTubePlayer: React.FC<DraggableYouTubePlayerProps> = ({ videoId, onClose }) => {
    const [position, setPosition] = useState({ x: 20, y: 20 });
    const dragRef = useRef<HTMLDivElement>(null);
    const isDraggingRef = useRef(false);
    const offsetRef = useRef({ x: 0, y: 0 });

    const onPointerDown = useCallback((e: React.PointerEvent) => {
        if (dragRef.current) {
            isDraggingRef.current = true;
            const rect = dragRef.current.getBoundingClientRect();
            offsetRef.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
            };
            dragRef.current.style.cursor = 'grabbing';
            // Prevent text selection while dragging
            e.preventDefault();
        }
    }, []);

    const onPointerMove = useCallback((e: PointerEvent) => {
        if (!isDraggingRef.current) return;
        setPosition({
            x: e.clientX - offsetRef.current.x,
            y: e.clientY - offsetRef.current.y,
        });
    }, []);

    const onPointerUp = useCallback(() => {
        isDraggingRef.current = false;
        if (dragRef.current) {
            dragRef.current.style.cursor = 'grab';
        }
    }, []);

    useEffect(() => {
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        return () => {
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
        };
    }, [onPointerMove, onPointerUp]);

    return (
        <div
            ref={dragRef}
            className="fixed z-50 w-80 bg-black rounded-lg shadow-2xl overflow-hidden border-2 border-gray-600"
            style={{ top: `${position.y}px`, left: `${position.x}px` }}
        >
            <div
                className="h-8 bg-gray-800 flex items-center justify-between px-2"
                style={{ cursor: 'grab' }}
                onPointerDown={onPointerDown}
            >
                <span className="text-xs font-bold text-white select-none">YouTube Player</span>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            <div className="aspect-video">
                <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                ></iframe>
            </div>
        </div>
    );
};

export default DraggableYouTubePlayer;
