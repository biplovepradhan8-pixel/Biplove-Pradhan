import React, { useState, useRef, useEffect, useCallback } from 'react';

interface PatternLockProps {
    onComplete: (pattern: number[]) => void;
    hasError: boolean;
}

const PatternLock: React.FC<PatternLockProps> = ({ onComplete, hasError }) => {
    const [isDrawing, setIsDrawing] = useState(false);
    const [path, setPath] = useState<number[]>([]);
    const [lines, setLines] = useState<{ x1: number, y1: number, x2: number, y2: number }[]>([]);
    const [currentLine, setCurrentLine] = useState<{ x1: number, y1: number, x2: number, y2: number } | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const dotRefs = useRef<(HTMLDivElement | null)[]>([]);

    const dots = Array.from({ length: 9 }, (_, i) => i);

    const getDotCenter = useCallback((index: number) => {
        const dotElement = dotRefs.current[index];
        const containerElement = containerRef.current;
        if (!dotElement || !containerElement) return null;
        const containerRect = containerElement.getBoundingClientRect();
        const dotRect = dotElement.getBoundingClientRect();
        return {
            x: dotRect.left - containerRect.left + dotRect.width / 2,
            y: dotRect.top - containerRect.top + dotRect.height / 2,
        };
    }, []);

    const updateLines = useCallback((newPath: number[]) => {
        const newLines = [];
        for (let i = 0; i < newPath.length - 1; i++) {
            const start = getDotCenter(newPath[i]);
            const end = getDotCenter(newPath[i + 1]);
            if (start && end) {
                newLines.push({ x1: start.x, y1: start.y, x2: end.x, y2: end.y });
            }
        }
        setLines(newLines);
    }, [getDotCenter]);

    const getPointerPosition = (e: React.PointerEvent) => {
        const containerRect = containerRef.current!.getBoundingClientRect();
        return {
            x: e.clientX - containerRect.left,
            y: e.clientY - containerRect.top,
        };
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.target instanceof HTMLElement && e.target.dataset.dotIndex) {
            e.preventDefault();
            setIsDrawing(true);
            const index = parseInt(e.target.dataset.dotIndex, 10);
            setPath([index]);
        }
    };
    
    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDrawing) return;
        e.preventDefault();
        
        const pos = getPointerPosition(e);
        const lastDotCenter = getDotCenter(path[path.length - 1]);
        if(lastDotCenter) {
            setCurrentLine({ x1: lastDotCenter.x, y1: lastDotCenter.y, x2: pos.x, y2: pos.y });
        }

        const dotElement = document.elementFromPoint(e.clientX, e.clientY);
        if (dotElement && dotElement instanceof HTMLElement && dotElement.dataset.dotIndex) {
            const index = parseInt(dotElement.dataset.dotIndex, 10);
            if (!path.includes(index)) {
                setPath(prevPath => {
                    const newPath = [...prevPath, index];
                    updateLines(newPath);
                    return newPath;
                });
            }
        }
    };
    
    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDrawing) return;
        e.preventDefault();
        setIsDrawing(false);
        setCurrentLine(null);
        if (path.length > 0) {
            onComplete(path);
        }
    };
    
    useEffect(() => {
        const handleGlobalPointerUp = () => {
             if (isDrawing) {
                setIsDrawing(false);
                setCurrentLine(null);
                if (path.length > 0) {
                    onComplete(path);
                }
            }
        };
        window.addEventListener('pointerup', handleGlobalPointerUp);
        return () => window.removeEventListener('pointerup', handleGlobalPointerUp);
    }, [isDrawing, path, onComplete]);


    return (
        <div
            ref={containerRef}
            className="relative w-64 h-64 touch-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
        >
            <svg className="absolute inset-0 w-full h-full overflow-visible">
                {lines.map((line, i) => (
                     <line key={i} {...line} stroke={hasError ? '#ef4444' : '#3b82f6'} strokeWidth="4" strokeLinecap="round" />
                ))}
                {currentLine && <line {...currentLine} stroke="#9ca3af" strokeWidth="4" strokeLinecap="round" />}
            </svg>

            <div className="grid grid-cols-3 grid-rows-3 w-full h-full">
                {dots.map(i => (
                    <div key={i} className="flex items-center justify-center">
                        <div
                            // FIX: Use a block body for the ref callback to ensure it returns void, as React expects.
                            ref={el => { dotRefs.current[i] = el; }}
                            data-dot-index={i}
                            className={`w-4 h-4 rounded-full transition-colors duration-200 pointer-events-auto ${
                                path.includes(i) ? (hasError ? 'bg-red-500' : 'bg-blue-500') : 'bg-gray-300 dark:bg-gray-600'
                            }`}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PatternLock;
