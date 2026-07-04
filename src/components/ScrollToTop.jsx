import { useLocation } from 'react-router-dom';
import { useLayoutEffect, useEffect } from 'react';

const ScrollToTop = () => {
    const { pathname } = useLocation();

    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, [pathname]);

    useEffect(() => {
        if (window.gtag) {
            window.gtag('event', 'page_view', {
                page_path: pathname,
                page_location: window.location.href,
            });
        }
    }, [pathname]);

    return null;
}

export default ScrollToTop;