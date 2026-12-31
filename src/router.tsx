import { createHashRouter, Navigate } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { ErrorPage } from './components/layout/ErrorPage'
import { CollectionPage } from './features/collection/CollectionPage'
import { AppearancePage } from './features/profile/AppearancePage'
import { MeasuresPage } from './features/measures/MeasuresPage'
import { StatsPage } from './features/stats/StatsPage'
import { BodyPage } from './features/stats/BodyPage'
import { MainExercisesPage } from './features/stats/MainExercisesPage'
import { MonthlyPage } from './features/stats/MonthlyPage'
import { ProfilePage } from './features/profile/ProfilePage'
import { HistoryPage } from './features/history/HistoryPage'
import { WorkoutDetailSheet } from './features/history/WorkoutDetailSheet'
import { WorkoutEditPage } from './features/history/WorkoutEditPage'
import { HomePage } from './features/home/HomePage'
import { ExerciseDetailSheet } from './features/exercises/ExerciseDetailSheet'
import { ExerciseListPage } from './features/exercises/ExerciseListPage'
import { ProgressPage } from './features/progress/ProgressPage'
import { RoutineEditorPage } from './features/routines/RoutineEditorPage'
import { RoutineListPage } from './features/routines/RoutineListPage'
import { SharePage } from './features/share/SharePage'
import { SessionPage } from './features/session/SessionPage'
import { SummaryPage } from './features/session/SummaryPage'

export const router = createHashRouter([
  {
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/latihan',
        element: <ExerciseListPage />,
        children: [{ path: ':id', element: <ExerciseDetailSheet /> }],
      },
      { path: '/rutinitas', element: <RoutineListPage /> },
      { path: '/rutinitas/baru', element: <RoutineEditorPage /> },
      { path: '/rutinitas/:id', element: <RoutineEditorPage /> },
      { path: '/sesi', element: <SessionPage /> },
      { path: '/selesai/:id', element: <SummaryPage /> },
      { path: '/', element: <HomePage /> },
      { path: '/profil', element: <ProfilePage /> },
      { path: '/riwayat', element: <HistoryPage />, children: [{ path: ':id', element: <WorkoutDetailSheet /> }] },
      { path: '/riwayat/:id/ubah', element: <WorkoutEditPage /> },
      { path: '/bagikan/:id', element: <SharePage /> },
      { path: '/koleksi', element: <CollectionPage /> },
      { path: '/tampilan', element: <AppearancePage /> },
      { path: '/ukuran', element: <MeasuresPage /> },
      { path: '/statistik', element: <StatsPage /> },
      { path: '/statistik/set', lazy: async () => ({ Component: (await import('./features/stats/MuscleSetsPage')).default }) },
      { path: '/statistik/distribusi', lazy: async () => ({ Component: (await import('./features/stats/DistributionPage')).default }) },
      { path: '/statistik/tubuh', element: <BodyPage /> },
      { path: '/statistik/utama', element: <MainExercisesPage /> },
      { path: '/statistik/bulanan', element: <MonthlyPage /> },
      { path: '/progres', element: <ProgressPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
