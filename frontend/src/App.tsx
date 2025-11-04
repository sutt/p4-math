/**
 * Main App Component
 */

import { AuthProvider } from './contexts/AuthContext';
import { Header } from './components/Header/Header';
import { ChatContainer } from './components/Chat/ChatContainer';
import { useChat } from './hooks/useChat';
import './App.css';

function App() {
  const { messages, loading, processingImage, imagePreview, sendMessage } = useChat();

  return (
    <AuthProvider>
      <div className="app">
        <Header />
        <main className="app-main">
          <ChatContainer
            messages={messages}
            onSendMessage={sendMessage}
            loading={loading}
            processingImage={processingImage}
            imagePreview={imagePreview}
          />
        </main>
      </div>
    </AuthProvider>
  );
}

export default App;
