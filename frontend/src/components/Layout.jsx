import React from 'react';
import Navigation from './Navigation';

function Layout({ children }) {
    return (
        <div className="app-layout">
            <Navigation />
            <div className="content-wrapper">
                {children}
            </div>
        </div>
    );
}

export default Layout; 