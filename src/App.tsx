import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import CourseHall from '@/pages/CourseHall';
import CourseDetail from '@/pages/CourseDetail';
import LiveRoom from '@/pages/LiveRoom';
import ReplayPlayer from '@/pages/ReplayPlayer';
import InstructorDashboard from '@/pages/InstructorDashboard';
import CreateCourse from '@/pages/CreateCourse';
import EditCourse from '@/pages/EditCourse';
import CourseStats from '@/pages/CourseStats';
import LiveControl from '@/pages/LiveControl';
import Profile from '@/pages/Profile';
import Reminders from '@/pages/Reminders';
import StudyPlanPage from '@/pages/StudyPlanPage';
import MyCourses from '@/pages/MyCourses';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<CourseHall />} />
          <Route path="/course/:id" element={<CourseDetail />} />
          <Route path="/live/:id" element={<LiveRoom />} />
          <Route path="/replay/:id" element={<ReplayPlayer />} />
          <Route path="/instructor" element={<InstructorDashboard />} />
          <Route path="/instructor/course/create" element={<CreateCourse />} />
          <Route path="/instructor/course/:id/edit" element={<EditCourse />} />
          <Route path="/instructor/course/:id/stats" element={<CourseStats />} />
          <Route path="/instructor/live/:id/control" element={<LiveControl />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/reminders" element={<Reminders />} />
          <Route path="/profile/plan" element={<StudyPlanPage />} />
          <Route path="/profile/courses" element={<MyCourses />} />
        </Route>
      </Routes>
    </Router>
  );
}
