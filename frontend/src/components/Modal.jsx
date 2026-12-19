
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import "./Modal.css";

function Modal({
    isOpen,
    onClose,
    title,
    description,
    children,
    size = "medium"
}) {
    const overlayRef = useRef(null);
    const modalBodyRef = useRef(null);

    // Close modal using Escape
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                onClose?.();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, onClose]);

    // Prevent background scrolling
    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    // Enable scrolling anywhere over the modal
    useEffect(() => {
        if (!isOpen) return;

        const overlay = overlayRef.current;
        const body = modalBodyRef.current;

        if (!overlay || !body) return;

        const handleWheel = (event) => {
            event.preventDefault();

            let delta = event.deltaY;

            if (event.deltaMode === 1) {
                delta *= 16;
            } else if (event.deltaMode === 2) {
                delta *= body.clientHeight;
            }

            body.scrollTop += delta;
        };

        overlay.addEventListener("wheel", handleWheel, {
            passive: false,
            capture: true
        });

        return () => {
            overlay.removeEventListener("wheel", handleWheel, true);
        };
    }, [isOpen]);

    if (!isOpen) {
        return null;
    }

    return createPortal(
        <div
            className="modal-overlay"
            ref={overlayRef}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose?.();
                }
            }}
        >
            <div
                className={`modal-container modal-${size}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >

                {/* MODAL HEADER */}
                <div className="modal-header">
                    <div>
                        <h2 id="modal-title">{title}</h2>

                        {description && (
                            <p>{description}</p>
                        )}
                    </div>

                    <button
                        type="button"
                        className="modal-close"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* MODAL CONTENT */}
                <div
                    className="modal-body"
                    ref={modalBodyRef}
                >
                    {children}
                </div>

            </div>
        </div>,
        document.body
    );
}

export default Modal;
