import Sidebar from './components/layout/Sidebar';
import Timeline from './components/layout/Timeline';
import ZoomToolbar from './components/preview/ZoomToolbar';
import LottieCanvas from './components/preview/LottieCanvas';
import { ExportDialog } from './components/sidebar/ExportDialog';
import { ToastContainer } from './components/common/ToastContainer';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

function App() {
    // Initialize global shortcuts
    useKeyboardShortcuts();

    return (
        <div className="h-screen w-screen flex flex-col font-sans text-text-1 overflow-hidden">

            {/* Top Section (Sidebar + Canvas) */}
            <div className="flex-1 flex overflow-hidden">

                <Sidebar />

                {/* Canvas / Preview Container */}
                <main className="flex-1 relative bg-bg overflow-hidden flex items-center justify-center">

                    {/* Dot Grid Background */}
                    <div
                        className="absolute inset-0 z-0 pointer-events-none"
                        style={{
                            backgroundImage: 'radial-gradient(circle, #D1D1D6 1px, transparent 1px)',
                            backgroundSize: '20px 20px',
                            backgroundPosition: '10px 10px'
                        }}
                    />

                    <ZoomToolbar />

                    {/* Centered Lottie Wrapper (z-10 puts it above dot grid) */}
                    <div className="z-10">
                        <LottieCanvas />
                    </div>

                </main>

            </div>

            {/* Bottom Layout Row */}
            <Timeline />

            {/* Global Overlays */}
            <ExportDialog />
            <ToastContainer />
        </div>
    );
}

export default App;
