import React from 'react';
import { createRoot } from 'react-dom/client';
import WorkspacePage from '../pages/WorkspacePage.jsx';
import '../../css/app.css';
import '../../css/workspace.css';

const root = document.getElementById('pj-workspace-root');
const data = document.getElementById('pj-workspace-data');

if (root && data) {
    createRoot(root).render(<WorkspacePage data={JSON.parse(data.textContent)} />);
}
