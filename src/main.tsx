import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MySemesterFcyt } from './MySemesterFcyt';

import './main.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MySemesterFcyt />
  </StrictMode>
);
