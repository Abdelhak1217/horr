import { Project, ProjectProposal, ProjectMessage } from '../types';

const STORAGE_KEY = 'mobius_projects';

// Initialize with some mock data if empty
const initializeStorage = () => {
  if (!localStorage.getItem(STORAGE_KEY)) {
    const mockProjects: Project[] = [
      {
        id: 'proj-1',
        clientId: 'client-123',
        clientName: 'Ahmed Developer',
        clientAvatar: 'https://i.pravatar.cc/150?u=client-123',
        title: 'Need a complete E-commerce Website',
        description: 'I am looking for an experienced full-stack developer to build a modern e-commerce site using React and Node.js. It needs payment integration and an admin panel.',
        budgetUSD: 1500,
        budgetDZD: 150000,
        category: 'Web Development',
        deadline: '2026-08-01',
        status: 'open',
        createdAt: new Date().toISOString(),
        proposals: []
      },
      {
        id: 'proj-2',
        clientId: 'client-456',
        clientName: 'Sarah Marketing',
        clientAvatar: 'https://i.pravatar.cc/150?u=client-456',
        title: 'Logo and Brand Identity Design',
        description: 'We are launching a new startup and need a complete brand identity package including logo, social media templates, and business card designs.',
        budgetUSD: 500,
        budgetDZD: 50000,
        category: 'Design',
        deadline: '2026-07-15',
        status: 'open',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        proposals: []
      }
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockProjects));
  }
};

const getProjectsFromStorage = (): Project[] => {
  initializeStorage();
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
};

const saveProjectsToStorage = (projects: Project[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
};

export const getProjects = async (): Promise<Project[]> => {
  return getProjectsFromStorage();
};

export const getProjectById = async (id: string): Promise<Project | null> => {
  const projects = getProjectsFromStorage();
  return projects.find(p => p.id === id) || null;
};

export const createProject = async (projectData: Omit<Project, 'id' | 'createdAt' | 'status' | 'proposals'>): Promise<Project> => {
  const projects = getProjectsFromStorage();
  const newProject: Project = {
    ...projectData,
    id: `proj-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: 'open',
    proposals: []
  };
  projects.unshift(newProject);
  saveProjectsToStorage(projects);
  return newProject;
};

export const submitProposal = async (projectId: string, proposalData: Omit<ProjectProposal, 'id' | 'projectId' | 'status' | 'createdAt'>): Promise<ProjectProposal> => {
  const projects = getProjectsFromStorage();
  const projectIndex = projects.findIndex(p => p.id === projectId);
  
  if (projectIndex === -1) throw new Error('Project not found');
  
  const newProposal: ProjectProposal = {
    ...proposalData,
    id: `prop-${Date.now()}`,
    projectId,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  projects[projectIndex].proposals.push(newProposal);
  saveProjectsToStorage(projects);
  return newProposal;
};

export const acceptProposal = async (projectId: string, proposalId: string): Promise<void> => {
  const projects = getProjectsFromStorage();
  const projectIndex = projects.findIndex(p => p.id === projectId);
  
  if (projectIndex === -1) throw new Error('Project not found');
  
  const project = projects[projectIndex];
  
  // Set the specific proposal to accepted, and others to rejected
  project.proposals = project.proposals.map(p => ({
    ...p,
    status: p.id === proposalId ? 'accepted' : 'rejected'
  }));
  
  project.status = 'in_progress';
  project.assignedFreelancerId = project.proposals.find(p => p.id === proposalId)?.freelancerId;
  project.messages = []; // Initialize chat array
  
  saveProjectsToStorage(projects);
};

export const sendProjectMessage = async (projectId: string, messageData: Omit<ProjectMessage, 'id' | 'createdAt'>): Promise<ProjectMessage> => {
  const projects = getProjectsFromStorage();
  const projectIndex = projects.findIndex(p => p.id === projectId);
  
  if (projectIndex === -1) throw new Error('Project not found');
  
  const newMessage: ProjectMessage = {
    ...messageData,
    id: `msg-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  
  if (!projects[projectIndex].messages) {
    projects[projectIndex].messages = [];
  }
  
  projects[projectIndex].messages!.push(newMessage);
  saveProjectsToStorage(projects);
  return newMessage;
};
