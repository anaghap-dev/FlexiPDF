import React, { useState } from 'react';
import { ThemeProvider } from './context/themeContext.jsx';
import Navbar from './components/Navbar/navbar.jsx';
import TabNavigation from './components/TabNavigation/tabNavigation';
import MergePDF from './components/MergePDF/mergePDF';
import SplitPDF from './components/SplitPDF/splitPDF';
import RotatePDF from './components/RotatePDF/rotatePDF';
import Footer from './components/Footer/footer';
import MessageAlert from './components/MessageAlert/messageAlert';
import './App.css';

// PDF.js library functions will be simulated for this prototype
export const simulatePdfLib = {
    getDocument: (file) => {
        return Promise.resolve({
            numPages: Math.floor(Math.random() * 10) + 1,
            pageInfo: Array(Math.floor(Math.random() * 10) + 1).fill().map((_, i) => ({ pageNumber: i + 1, rotation: 0 }))
        });
    },
    mergePdfs: (files) => {
        return new Blob(['simulated merged pdf'], { type: 'application/pdf' });
    },
    splitPdf: (file, pages) => {
        return [new Blob(['simulated split pdf'], { type: 'application/pdf' })];
    },
    rotatePdf: (file, pageNumber, rotation) => {
        return new Blob(['simulated rotated pdf'], { type: 'application/pdf' });
    }
};

const App = () => {
    const [activeTab, setActiveTab] = useState('merge');
    const [message, setMessage] = useState({ text: '', type: '' });
    const [processing, setProcessing] = useState(false);

    const downloadBlob = (blob, fileName) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <ThemeProvider>
            <div className="app-container">
                <div className="toolkit-container">
                    <Navbar />

                    <TabNavigation
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                    />

                    {message.text && (
                        <MessageAlert message={message} />
                    )}

                    {activeTab === 'merge' && (
                        <MergePDF
                            setMessage={setMessage}
                            processing={processing}
                            setProcessing={setProcessing}
                            downloadBlob={downloadBlob}
                        />
                    )}

                    {activeTab === 'split' && (
                        <SplitPDF
                            setMessage={setMessage}
                            processing={processing}
                            setProcessing={setProcessing}
                            downloadBlob={downloadBlob}
                        />
                    )}

                    {activeTab === 'rotate' && (
                        <RotatePDF
                            setMessage={setMessage}
                            processing={processing}
                            setProcessing={setProcessing}
                            downloadBlob={downloadBlob}
                        />
                    )}

                    <Footer />
                </div>
            </div>
        </ThemeProvider>
    );
};

export default App;