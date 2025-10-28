

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ThankYou = () => {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(3);
  const [isActive, setIsActive] = useState(true); 

  useEffect(() => {
    if (!isActive) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(timer);
          navigate('/', { replace: true }); 
        }
        return prev - 1;
      });
    }, 1000);

    
    return () => {
      clearInterval(timer);
      setIsActive(false);
    };
  }, [navigate, isActive]);

  return (
    <>
    <div className="flex flex-col items-center justify-center h-screen bg-[#20bf6d] text-white text-center">
      <h1 className="text-3xl font-semibold mb-6">Thanks For Ordering!</h1>

    
  <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24"><path fill="#fff" d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2S2 6.477 2 12s4.477 10 10 10m5.457-12.543L11 15.914l-4.207-4.207l1.414-1.414L11 13.086l5.043-5.043z" strokeWidth="0.5" stroke="#fff"/></svg>
  <div className=''>

        <p className="text-lg">Redirecting in {countdown}...</p>
    </div>
    </div>
  
    </>
  );
};

export default ThankYou;
