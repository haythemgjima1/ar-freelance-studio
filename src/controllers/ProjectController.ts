
import { ProjectModel, ProjectData } from "@/models/ProjectModel";
import { useState } from "react";

export const useProjectController = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  /**
   * Create a new project
   */
  const createProject = async (projectData: ProjectData) => {
    try {
      setLoading(true);
      setError(null);
      const project = await ProjectModel.create(projectData);
      return project;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to create project'));
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Update an existing project
   */
  const updateProject = async (projectId: string, projectData: Partial<ProjectData>) => {
    try {
      setLoading(true);
      setError(null);
      const project = await ProjectModel.update(projectId, projectData);
      return project;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update project'));
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Delete a project
   */
  const deleteProject = async (projectId: string) => {
    try {
      setLoading(true);
      setError(null);
      await ProjectModel.delete(projectId);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete project'));
      return false;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get client projects
   */
  const getClientProjects = async (clientId: string) => {
    try {
      setLoading(true);
      setError(null);
      const projects = await ProjectModel.getByClientId(clientId);
      return projects;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch projects'));
      return [];
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get open projects for freelancers
   */
  const getOpenProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const projects = await ProjectModel.getOpenProjects();
      return projects;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch open projects'));
      return [];
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get project by ID
   */
  const getProject = async (projectId: string) => {
    try {
      setLoading(true);
      setError(null);
      const project = await ProjectModel.getById(projectId);
      return project;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch project'));
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    createProject,
    updateProject,
    deleteProject,
    getClientProjects,
    getOpenProjects,
    getProject,
    loading,
    error
  };
};
