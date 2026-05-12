import React, { useEffect, useReducer, useState } from "react";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";

type Task = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

type TaskAction =
  | { type: "ADD_TASK"; payload: string }
  | { type: "TOGGLE_TASK"; payload: string }
  | { type: "REMOVE_TASK"; payload: string };

const initialTasks: Task[] = [];

function createTaskId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function taskReducer(state: Task[], action: TaskAction) {
  switch (action.type) {
    case "ADD_TASK": {
      const title = action.payload.trim();

      if (!title) {
        return state;
      }

      const newTask: Task = {
        id: createTaskId(),
        title,
        completed: false,
        createdAt: new Date().toISOString(),
      };

      return [newTask, ...state];
    }

    case "TOGGLE_TASK":
      return state.map((task) =>
        task.id === action.payload
          ? { ...task, completed: !task.completed }
          : task
      );

    case "REMOVE_TASK":
      return state.filter((task) => task.id !== action.payload);

    default:
      return state;
  }
}

export default function TodoApp() {
  const [tasks, dispatch] = useReducer(taskReducer, initialTasks);
  const [taskTitle, setTaskTitle] = useState("");
  const [lastUpdateMessage, setLastUpdateMessage] = useState("");

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  useEffect(() => {
    if (tasks.length === 0) {
      setLastUpdateMessage("Nenhuma tarefa cadastrada no momento.");
      return;
    }

    setLastUpdateMessage(
      `Lista atualizada: ${tasks.length} tarefa(s) cadastrada(s).`
    );
  }, [tasks]);

  function handleSubmit() {
    dispatch({
      type: "ADD_TASK",
      payload: taskTitle,
    });

    setTaskTitle("");
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Text style={styles.iconText}>✓</Text>
          </View>

          <Text style={styles.title}>Lista de Tarefas</Text>
          <Text style={styles.subtitle}>
            Organize suas atividades, acompanhe o progresso e mantenha o foco.
          </Text>
        </View>

        <View style={styles.form}>
          <TextInput
            value={taskTitle}
            onChangeText={setTaskTitle}
            placeholder="Digite uma nova tarefa..."
            placeholderTextColor="#64748b"
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
            style={styles.input}
          />

          <Pressable style={styles.addButton} onPress={handleSubmit}>
            <Text style={styles.addButtonText}>Adicionar</Text>
          </Pressable>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total</Text>
            <Text style={styles.statValue}>{totalTasks}</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Pendentes</Text>
            <Text style={styles.statValue}>{pendingTasks}</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Concluídas</Text>
            <Text style={styles.statValue}>{completedTasks}</Text>
          </View>
        </View>

        <Text style={styles.updateMessage}>{lastUpdateMessage}</Text>

        <View style={styles.taskList}>
          {tasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Sua lista está vazia.</Text>
              <Text style={styles.emptyDescription}>
                Adicione uma tarefa para começar a organizar seu dia.
              </Text>
            </View>
          ) : (
            tasks.map((task) => (
              <View
                key={task.id}
                style={[
                  styles.taskCard,
                  task.completed && styles.taskCardCompleted,
                ]}
              >
                <Pressable
                  onPress={() =>
                    dispatch({ type: "TOGGLE_TASK", payload: task.id })
                  }
                  style={[
                    styles.toggleButton,
                    task.completed && styles.toggleButtonCompleted,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Marcar tarefa como concluída"
                >
                  <Text
                    style={[
                      styles.toggleButtonText,
                      task.completed && styles.toggleButtonTextCompleted,
                    ]}
                  >
                    {task.completed ? "✓" : ""}
                  </Text>
                </Pressable>

                <View style={styles.taskContent}>
                  <Text
                    style={[
                      styles.taskTitle,
                      task.completed && styles.taskTitleCompleted,
                    ]}
                  >
                    {task.title}
                  </Text>
                  <Text style={styles.taskStatus}>
                    {task.completed ? "Tarefa concluída" : "Tarefa pendente"}
                  </Text>
                </View>

                <Pressable
                  onPress={() =>
                    dispatch({ type: "REMOVE_TASK", payload: task.id })
                  }
                  style={styles.removeButton}
                  accessibilityRole="button"
                  accessibilityLabel="Remover tarefa"
                >
                  <Text style={styles.removeButtonText}>Excluir</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  container: {
    padding: 20,
    paddingBottom: 32,
  },
  header: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 24,
    marginBottom: 20,
    padding: 28,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },
  iconContainer: {
    alignItems: "center",
    backgroundColor: "#0f172a",
    borderRadius: 20,
    height: 72,
    justifyContent: "center",
    marginBottom: 16,
    width: 72,
  },
  iconText: {
    color: "#ffffff",
    fontSize: 36,
    fontWeight: "800",
  },
  title: {
    color: "#0f172a",
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    color: "#475569",
    fontSize: 16,
    lineHeight: 22,
    marginTop: 8,
    textAlign: "center",
  },
  form: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    gap: 12,
    marginBottom: 16,
    padding: 14,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  input: {
    borderColor: "#cbd5e1",
    borderRadius: 16,
    borderWidth: 1,
    color: "#0f172a",
    fontSize: 16,
    minHeight: 50,
    paddingHorizontal: 14,
  },
  addButton: {
    alignItems: "center",
    backgroundColor: "#0f172a",
    borderRadius: 16,
    justifyContent: "center",
    minHeight: 50,
  },
  addButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  statsGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    flex: 1,
    padding: 16,
  },
  statLabel: {
    color: "#64748b",
    fontSize: 13,
  },
  statValue: {
    color: "#0f172a",
    fontSize: 28,
    fontWeight: "800",
    marginTop: 4,
  },
  updateMessage: {
    color: "#64748b",
    fontSize: 14,
    marginBottom: 14,
  },
  taskList: {
    gap: 12,
  },
  emptyState: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#cbd5e1",
    borderRadius: 22,
    borderStyle: "dashed",
    borderWidth: 1,
    padding: 28,
  },
  emptyTitle: {
    color: "#334155",
    fontSize: 17,
    fontWeight: "700",
  },
  emptyDescription: {
    color: "#64748b",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    textAlign: "center",
  },
  taskCard: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#e2e8f0",
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    padding: 14,
  },
  taskCardCompleted: {
    backgroundColor: "#ecfdf5",
    borderColor: "#a7f3d0",
  },
  toggleButton: {
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 15,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  toggleButtonCompleted: {
    backgroundColor: "#059669",
  },
  toggleButtonText: {
    color: "#334155",
    fontSize: 24,
    fontWeight: "800",
  },
  toggleButtonTextCompleted: {
    color: "#ffffff",
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    color: "#0f172a",
    fontSize: 17,
    fontWeight: "700",
  },
  taskTitleCompleted: {
    color: "#065f46",
    textDecorationLine: "line-through",
  },
  taskStatus: {
    color: "#64748b",
    fontSize: 13,
    marginTop: 3,
  },
  removeButton: {
    alignItems: "center",
    backgroundColor: "#fee2e2",
    borderRadius: 14,
    justifyContent: "center",
    minHeight: 42,
    paddingHorizontal: 12,
  },
  removeButtonText: {
    color: "#dc2626",
    fontSize: 13,
    fontWeight: "700",
  },
});
