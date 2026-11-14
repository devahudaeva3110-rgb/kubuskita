import { Navigate, Route, Routes } from 'react-router-dom';
import ServerBanner from './components/ServerBanner.jsx';
import DiagnosticScreen from './screens/DiagnosticScreen.jsx';
import HomeScreen from './screens/HomeScreen.jsx';
import LessonScreen from './screens/LessonScreen.jsx';
import LoginScreen from './screens/LoginScreen.jsx';
import PracticeScreen from './screens/PracticeScreen.jsx';
import TestScreen from './screens/TestScreen.jsx';
import { useAuth } from './state/AuthContext.jsx';

function Private({ children }) {
  const { student } = useAuth();
  return student ? children : <Navigate to="/" replace />;
}

export default function App() {
  const { student } = useAuth();
  return (
    <>
      <ServerBanner />
      <Routes>
        <Route path="/" element={student ? <Navigate to={student.diagnostic_done ? '/beranda' : '/cek-kesiapan'} replace /> : <LoginScreen />} />
        <Route path="/cek-kesiapan" element={<Private><DiagnosticScreen /></Private>} />
        <Route path="/beranda" element={<Private><HomeScreen /></Private>} />
        <Route path="/modul/:moduleId" element={<Private><LessonScreen /></Private>} />
        <Route path="/latihan/:moduleId" element={<Private><PracticeScreen /></Private>} />
        <Route path="/tes/:kind" element={<Private><TestScreen /></Private>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
