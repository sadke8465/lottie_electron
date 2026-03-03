import React, { useCallback, useState } from 'react';
import { Upload, Check } from '../../design/icons';
import { motion } from 'framer-motion';
import { SPRING_BOUNCY } from '../../design/animations';
import { useEditorStore } from '../../state/editor-store';
import { useToastStore } from '../../state/toast-store';

const Header: React.FC = () => {
    const [isHovering, setIsHovering] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    const loadFile = useEditorStore((state) => state.loadFile);
    const fileName = useEditorStore((state) => state.fileName);
    const showToast = useToastStore((state) => state.showToast);

    const handleUploadClick = useCallback(async () => {
        const result = await window.electronAPI.openFile();
        if (result) {
            try {
                const data = JSON.parse(result.content);
                // Extract filename from path (e.g. /users/test/animation.json -> animation.json)
                const name = result.path.split(/[/\\]/).pop() || 'Unknown File';

                if (!data.layers || data.layers.length === 0) {
                    showToast("Warning: No layers found in this Lottie file.");
                }

                loadFile(data, result.path, name);
                document.title = `Designit Lottie — ${name}`;
            } catch (e) {
                console.error('Failed to parse Lottie JSON:', e);
                showToast("Error parsing JSON. Ensure it's a valid Lottie file.");
            }
        }
    }, [loadFile, showToast]);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];

        if (file && file.name.endsWith('.json')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (typeof event.target?.result === 'string') {
                    try {
                        const data = JSON.parse(event.target.result);
                        if (!data.layers || data.layers.length === 0) {
                            showToast("Warning: No layers found in this Lottie file.");
                        }
                        // For web-based drops we might not have a real absolute path
                        const electronFile = file as File & { path?: string };
                        loadFile(data, electronFile.path || file.name, file.name);
                        document.title = `Designit Lottie — ${file.name}`;
                    } catch (err) {
                        showToast("Error parsing JSON. Ensure it's a valid Lottie file.");
                    }
                }
            };
            reader.readAsText(file);
        } else {
            showToast("Please drop a valid .json Lottie file.");
        }
    };

    return (
        <div className="p-4 shrink-0">
            <h1 className="font-semibold text-text-1 text-md mb-4 flex items-center gap-2">
                <span className="w-5 h-5 bg-accent rounded text-white flex items-center justify-center text-[10px] font-bold">
                    D
                </span>
                Designit
            </h1>

            <div
                className={`relative w-full rounded-lg transition-all duration-200 cursor-pointer overflow-hidden pb-4 pt-4 px-2 text-center border-2 border-dashed
          ${fileName
                        ? 'border-success bg-success-bg border-solid'
                        : isHovering || isDragging
                            ? 'border-accent bg-accent-subtle'
                            : 'border-black/15 bg-surface-2'
                    }
        `}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleUploadClick}
            >
                <div className="flex flex-col items-center justify-center gap-2 relative z-10">
                    {fileName ? (
                        <>
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={SPRING_BOUNCY}
                                className="w-[30px] h-[30px] rounded-full bg-success text-white flex items-center justify-center shadow-sm"
                            >
                                <Check size={16} strokeWidth={2.5} />
                            </motion.div>
                            <div>
                                <div className="text-sm font-semibold text-text-1 truncate max-w-[220px]">
                                    {fileName}
                                </div>
                                <div className="text-xs text-text-3 font-medium mt-0.5">
                                    ✓ loaded
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <motion.div
                                animate={isHovering ? { scale: [1, 1.05, 1] } : { scale: 1 }}
                                transition={{ duration: 0.5, repeat: isHovering ? Infinity : 0, ease: "easeInOut" }}
                                className="w-[30px] h-[30px] rounded-full bg-info-bg text-accent flex items-center justify-center"
                            >
                                <Upload size={16} strokeWidth={2} />
                            </motion.div>
                            <div>
                                <div className={`text-sm font-semibold transition-colors ${isHovering ? 'text-accent' : 'text-text-1'}`}>
                                    Upload Lottie JSON
                                </div>
                                <div className="text-xs text-text-3 font-medium mt-0.5">
                                    or drag and drop
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Header;
