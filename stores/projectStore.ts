import { create } from 'zustand';
import type { Project } from '@/types';

interface ProjectState {
  projects: Project[];
  setProjects: (projects: Project[]) => void;
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
  projects: [],
  
  setProjects: (projects) => {
    set({ projects });
  },

  addProject: (project) => {
    const newProject: Project = {
      ...project,
      id: Date.now().toString(),
      createdAt: Date.now(),
    };
    set((state) => ({
      projects: [...state.projects, newProject],
    }));
  },
}));
