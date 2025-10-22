import { Navigate, Outlet } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

interface DecodedToken {
    user_name: string;
    iat: number;
    exp: number;
}

const ProtectedRoute = () => {
    const token = localStorage.getItem('access_token');
    let isTokenValid = false;

    if(token){
        try{
            const decodedToken = jwtDecode<DecodedToken>(token);
            const currentTime = Date.now()/1000;

            if( decodedToken.exp > currentTime){
                isTokenValid = true;
            } else {
                localStorage.removeItem('access_token');
                console.warn('Token expirado, redirecionando para login.');
            }
        } catch(error){
            localStorage.removeItem('access_token');
            console.error('Erro ao decodificar token:', error);
            isTokenValid = false;
        }
    }

    if(!isTokenValid){
        return <Navigate to="/login" replace/>;
    }

    return <Outlet/>;
};

export default ProtectedRoute;