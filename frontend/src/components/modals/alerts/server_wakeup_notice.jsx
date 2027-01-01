import React, { useEffect, useRef, useState } from 'react';
import '../../../../assets/stylesheets/red_spinner.scss';
import '../../../../assets/stylesheets/overlays.scss';

const EXIT_ANIMATION_MS = 280;

const ServerWakeupNotice = ({ isActive }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isExiting, setIsExiting] = useState(false);
    const exitTimerRef = useRef(null);

    useEffect(() => {
        if (exitTimerRef.current) {
            clearTimeout(exitTimerRef.current);
            exitTimerRef.current = null;
        }

        if (isActive) {
            setIsExiting(false);
            const rafId = requestAnimationFrame(() => {
                setIsVisible(true);
            });
            return () => cancelAnimationFrame(rafId);
        }

        if (isVisible) {
            setIsVisible(false);
            setIsExiting(true);
            exitTimerRef.current = setTimeout(() => {
                setIsExiting(false);
            }, EXIT_ANIMATION_MS);
        }

        return () => {
            if (exitTimerRef.current) {
                clearTimeout(exitTimerRef.current);
                exitTimerRef.current = null;
            }
        };
    }, [isActive]);

    if (!isActive && !isExiting) return null;

    const stateClass = isExiting
        ? 'is-exiting'
        : isVisible
            ? 'is-visible'
            : '';

    return (
        <div
            className={`server-wakeup-notice ${stateClass}`.trim()}
            role="status"
            aria-live="polite"
        >
            <svg
                className="red-spinner server-wakeup-notice__spinner"
                viewBox="0 0 100 100"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="server-wakeup-spinner-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#E50914" stopOpacity="1" />
                        <stop offset="70%" stopColor="#E50914" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#E50914" stopOpacity="0" />
                    </linearGradient>
                </defs>
                <path
                    d="M 44 10 A 40 40 0 1 0 54 90"
                    fill="none"
                    stroke="url(#server-wakeup-spinner-grad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                />
            </svg>

            <p className="server-wakeup-notice__text">
                <span className="server-wakeup-notice__text--medium">
                    Waking up server.
                </span>{' '}
                <span className="server-wakeup-notice__text--regular">
                    Please wait a couple of seconds for the server to spin up...
                </span>
            </p>
        </div>
    );
};

export default ServerWakeupNotice;
