import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./Login";
import Dashboard from "./Dashboard";
import Projects from "./projects";
import Individual from './individualproject'
import IndividualTask from './individualtask'
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>

        {/* default route */}
        <Route path="/" element={<Login/>} />
        <Route path="/dashboard" element={<Dashboard/>} />
        <Route path="/projects" element={<Projects/>} />
          <Route path="/project/:id" element={<Individual/>} />
          <Route path='/project/:projectId/tasks/:taskid' element={<IndividualTask/>} />
      </Routes>
    </BrowserRouter>
  );
}