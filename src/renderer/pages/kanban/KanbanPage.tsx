import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  Typography,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  Message,
  Tooltip,
  Empty,
  Spin,
} from '@arco-design/web-react';
import {
  IconPlus,
  IconArrowLeft,
  IconCheckCircleFill,
  IconClockCircle,
  IconExclamationCircleFill,
  IconDelete,
  IconUser,
  IconLink,
  IconDragDot,
} from '@arco-design/web-react/icon';
import { team as teamIpc } from '@/common/adapter/ipcBridge';
import type { TeamTask, TTeam } from '@process/team/types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const { Title, Text } = Typography;

interface KanbanColumn {
  id: string;
  title: string;
  status: TeamTask['status'];
  color: string;
}

const COLUMNS: KanbanColumn[] = [
  {
    id: 'col-pending',
    title: '📋 To Do',
    status: 'pending',
    color: '#f0f1f5',
  },
  {
    id: 'col-in_progress',
    title: '🔄 In Progress',
    status: 'in_progress',
    color: '#e8f3ff',
  },
  {
    id: 'col-completed',
    title: '✅ Done',
    status: 'completed',
    color: '#e8ffea',
  },
];

const KanbanPage: React.FC = () => {
  const { id: teamId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<TeamTask[]>([]);
  const [team, setTeam] = useState<TTeam | null>(null);
  const [loading, setLoading] = useState(true);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [form] = Form.useForm();

  // Load team and tasks
  useEffect(() => {
    if (!teamId) return;

    const loadData = async () => {
      try {
        setLoading(true);

        // Load team
        const teamData = await teamIpc.get.invoke({ id: teamId });
        setTeam(teamData);

        // Load tasks
        const tasksData = await teamIpc.getTasks.invoke({ teamId });
        const activeTasks = tasksData.filter((t: TeamTask) => t.status !== 'deleted');
        setTasks(activeTasks);
      } catch (error) {
        console.error('[Kanban] Failed to load data:', error);
        Message.error('Falha ao carregar dados do Kanban');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [teamId]);

  // Handle drag start
  const handleDragStart = useCallback((taskId: string) => {
    setDraggedTaskId(taskId);
  }, []);

  // Handle drag over
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  // Handle drop
  const handleDrop = useCallback(
    async (e: React.DragEvent, newStatus: TeamTask['status']) => {
      e.preventDefault();

      if (!draggedTaskId) return;

      const task = tasks.find((t) => t.id === draggedTaskId);
      if (!task || task.status === newStatus) {
        setDraggedTaskId(null);
        return;
      }

      try {
        await teamIpc.updateTask.invoke({ taskId: draggedTaskId, status: newStatus });

        setTasks((prev) =>
          prev.map((t) => (t.id === draggedTaskId ? { ...t, status: newStatus, updatedAt: Date.now() } : t))
        );

        Message.success('Task movida!');
      } catch (error) {
        console.error('[Kanban] Failed to update task:', error);
        Message.error('Falha ao atualizar task');
      } finally {
        setDraggedTaskId(null);
      }
    },
    [draggedTaskId, tasks]
  );

  // Create task
  const handleCreateTask = useCallback(
    async (values: any) => {
      if (!teamId) return;

      try {
        const newTask = await teamIpc.createTask.invoke({
          teamId,
          subject: values.subject,
          description: values.description,
          owner: values.owner,
          status: 'pending',
          metadata: {
            priority: values.priority || 'medium',
          },
        });

        setTasks((prev) => [...prev, newTask]);
        setCreateModalVisible(false);
        form.resetFields();
        Message.success('Task criada com sucesso!');
      } catch (error) {
        console.error('[Kanban] Failed to create task:', error);
        Message.error('Falha ao criar task');
      }
    },
    [teamId, form]
  );

  // Delete task
  const handleDeleteTask = useCallback(async (taskId: string) => {
    try {
      await teamIpc.deleteTask.invoke({ taskId });
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      Message.success('Task deletada');
    } catch (error) {
      console.error('[Kanban] Failed to delete task:', error);
      Message.error('Falha ao deletar task');
    }
  }, []);

  // Get tasks by column
  const getTasksByColumn = useCallback(
    (status: TeamTask['status']) => {
      return tasks.filter((task) => task.status === status);
    },
    [tasks]
  );

  // Get agent name by ID
  const getAgentName = useCallback(
    (agentId?: string) => {
      if (!agentId || !team) return 'Sem responsável';
      const agent = team.agents.find((a: any) => a.id === agentId);
      return (agent as any)?.name || agentId;
    },
    [team]
  );

  // Get priority color
  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'red';
      case 'medium':
        return 'orange';
      case 'low':
        return 'green';
      default:
        return 'gray';
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin />
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f6f7' }}>
      {/* Header */}
      <div
        style={{
          padding: '16px 24px',
          background: '#fff',
          borderBottom: '1px solid #e5e6eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Space>
          <Button icon={<IconArrowLeft />} onClick={() => navigate(-1)} type='text' />
          <Title heading={4} style={{ margin: 0 }}>
            📊 Kanban - {team?.name || 'Projeto'}
          </Title>
        </Space>
        <Button type='primary' icon={<IconPlus />} onClick={() => setCreateModalVisible(true)}>
          Nova Task
        </Button>
      </div>

      {/* Kanban Board */}
      <div style={{ flex: 1, padding: '24px', overflow: 'auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', height: '100%' }}>
          {COLUMNS.map((column) => (
            <div
              key={column.id}
              style={{ background: '#f0f1f5', borderRadius: '8px', padding: '16px' }}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.status)}
            >
              {/* Column Header */}
              <div
                style={{
                  marginBottom: '16px',
                  padding: '12px',
                  background: '#fff',
                  borderRadius: '6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Space>
                  <Text style={{ fontWeight: 'bold' }}>{column.title}</Text>
                </Space>
                <Tag>{getTasksByColumn(column.status).length}</Tag>
              </div>

              {/* Drop Area */}
              <div
                style={{
                  minHeight: '400px',
                  background: draggedTaskId ? '#e8f3ff20' : 'transparent',
                  transition: 'background 0.2s',
                  borderRadius: '6px',
                  padding: '8px',
                }}
              >
                {getTasksByColumn(column.status).length === 0 ? (
                  <Empty description='Nenhuma task' style={{ padding: '40px 0' }} />
                ) : (
                  getTasksByColumn(column.status).map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => handleDragStart(task.id)}
                      style={{
                        marginBottom: '12px',
                        cursor: 'grab',
                        opacity: draggedTaskId === task.id ? 0.5 : 1,
                      }}
                    >
                      <Card
                        hoverable
                        style={{
                          border: '1px solid #e5e6eb',
                          borderRadius: '6px',
                        }}
                      >
                        {/* Task Subject */}
                        <div style={{ marginBottom: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                            <IconDragDot style={{ cursor: 'grab', color: '#86909c' }} />
                            <Text style={{ display: 'block', fontWeight: 'bold' }}>{task.subject}</Text>
                          </div>
                          {task.description && (
                            <Text type='secondary' style={{ fontSize: '12px' }}>
                              {task.description.substring(0, 80)}
                              {task.description.length > 80 ? '...' : ''}
                            </Text>
                          )}
                        </div>

                        {/* Task Meta */}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginTop: '12px',
                          }}
                        >
                          <Space size='small'>
                            {task.owner && (
                              <Tooltip content={getAgentName(task.owner)}>
                                <Tag icon={<IconUser />}>{getAgentName(task.owner).split(' ')[0]}</Tag>
                              </Tooltip>
                            )}
                            {(task.metadata as any)?.priority && (
                              <Tag color={getPriorityColor((task.metadata as any).priority)}>
                                {(task.metadata as any).priority}
                              </Tag>
                            )}
                          </Space>

                          <Space size='small'>
                            {task.blockedBy.length > 0 && (
                              <Tooltip content={`Bloqueada por ${task.blockedBy.length} task(s)`}>
                                <IconLink style={{ color: '#ff7d00', fontSize: '14px' }} />
                              </Tooltip>
                            )}
                            <Tooltip content='Deletar task'>
                              <Button
                                type='text'
                                size='mini'
                                icon={<IconDelete />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteTask(task.id);
                                }}
                                style={{ color: '#f53f3f' }}
                              />
                            </Tooltip>
                          </Space>
                        </div>

                        {/* Timestamp */}
                        <div
                          style={{
                            marginTop: '8px',
                            fontSize: '11px',
                            color: '#86909c',
                          }}
                        >
                          Atualizada {dayjs(task.updatedAt).fromNow()}
                        </div>
                      </Card>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Task Form */}
      {createModalVisible && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Card style={{ width: 600, maxHeight: '90vh', overflow: 'auto' }}>
            <Typography.Title heading={5}>Criar Nova Task</Typography.Title>
            <Form form={form} layout='vertical' onSubmit={handleCreateTask} style={{ marginTop: '16px' }}>
              <Form.Item label='Assunto' field='subject' rules={[{ required: true, message: 'Campo obrigatório' }]}>
                <Input placeholder='Ex: Implementar autenticação OAuth' />
              </Form.Item>

              <Form.Item label='Descrição' field='description'>
                <Input.TextArea placeholder='Descreva os detalhes da task...' autoSize={{ minRows: 3, maxRows: 6 }} />
              </Form.Item>

              <Form.Item label='Responsável' field='owner'>
                <Select placeholder='Selecione um agente'>
                  {(team?.agents as any[])?.map((agent: any) => (
                    <Select.Option key={agent.id} value={agent.id}>
                      {agent.name} ({agent.role})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item label='Prioridade' field='priority' initialValue='medium'>
                <Select>
                  <Select.Option value='low'>🟢 Baixa</Select.Option>
                  <Select.Option value='medium'>🟡 Média</Select.Option>
                  <Select.Option value='high'>🔴 Alta</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                <Space>
                  <Button
                    onClick={() => {
                      setCreateModalVisible(false);
                      form.resetFields();
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button type='primary' htmlType='submit'>
                    Criar Task
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default KanbanPage;
