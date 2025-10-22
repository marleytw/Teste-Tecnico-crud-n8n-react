import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/Login';
import MessageListPage from './pages/MessageList';
import MessageCreatePage from './pages/MessageCreate';
import MessageEditPage from './pages/MessageEdit';
import ProtectedRoute from './components/ProtectedRoute';

function App(){
  return (
    <BrowserRouter>
        <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path='/' element={<MessageListPage/>} />
              <Route path='/messages/new' element={<MessageCreatePage/>} />
              <Route path='/messages/edit/:id' element={<MessageEditPage/>} />
            
            </Route>
        </Routes>    
    </BrowserRouter>
  );
}

export default App;
