
import { supabase } from "@/integrations/supabase/client";

export interface ProjectData {
  id?: string;
  title: string;
  description: string;
  budget_min?: number;
  budget_max?: number;
  client_id: string;
  status?: 'draft' | 'open' | 'in_progress' | 'completed' | 'canceled';
  deadline?: string | null;
}

export class ProjectModel {
  /**
   * Get project by ID
   */
  static async getById(projectId: string) {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single();
      
    if (error) throw error;
    return data;
  }

  /**
   * Create new project
   */
  static async create(project: ProjectData) {
    const { data, error } = await supabase
      .from('projects')
      .insert(project)
      .select()
      .single();
      
    if (error) throw error;
    return data;
  }

  /**
   * Update project
   */
  static async update(projectId: string, project: Partial<ProjectData>) {
    const { data, error } = await supabase
      .from('projects')
      .update(project)
      .eq('id', projectId)
      .select()
      .single();
      
    if (error) throw error;
    return data;
  }

  /**
   * Delete project
   */
  static async delete(projectId: string) {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId);
      
    if (error) throw error;
    return true;
  }

  /**
   * Get projects by client ID
   */
  static async getByClientId(clientId: string) {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('client_id', clientId);
      
    if (error) throw error;
    return data;
  }

  /**
   * Get open projects
   */
  static async getOpenProjects() {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('status', 'open');
      
    if (error) throw error;
    return data;
  }
}
