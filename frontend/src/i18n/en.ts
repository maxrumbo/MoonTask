export interface Dictionary {
  common: {
    appName: string;
    tagline: string;
    cancel: string;
    close: string;
    save: string;
    saving: string;
    delete: string;
    deleting: string;
    edit: string;
    loading: string;
    retry: string;
    languageLabel: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    signIn: string;
    signingIn: string;
    createAccount: string;
    creatingAccount: string;
    noAccountPrompt: string;
    registerLink: string;
    hasAccountPrompt: string;
    loginLink: string;
    passwordRequirement: string;
    demoButton: string;
    logout: string;
    errors: {
      requiredFields: string;
      nameTooShort: string;
      usernameInvalid: string;
      passwordTooShort: string;
      passwordMismatch: string;
      invalidCredentials: string;
      usernameTaken: string;
      network: string;
      generic: string;
    };
  };
  status: {
    Todo: string;
    "In Progress": string;
    Done: string;
  };
  dashboard: {
    loadingWorkspace: string;
    loadError: string;
    stats: {
      overview: string;
      overviewSubtitle: string;
      todo: string;
      inProgress: string;
      done: string;
      overdue: string;
      completedLabel: string;
      ofLabel: string;
      doneLower: string;
    };
    filters: {
      cardTitle: string;
      searchPlaceholder: string;
      allStatuses: string;
      allAssignees: string;
      filtersToggle: string;
      clearFilters: string;
      boardView: string;
      listView: string;
      newTask: string;
    };
    board: {
      addInColumn: string;
      emptyColumn: string;
      dragHint: string;
    };
    table: {
      title: string;
      status: string;
      deadline: string;
      assignee: string;
      actions: string;
      emptyFiltered: string;
      emptyWorkspace: string;
      createFirst: string;
    };
    card: {
      unassigned: string;
      noDeadline: string;
      dueToday: string;
      overdue: string;
      statusLabel: string;
      editTask: string;
      deleteTask: string;
    };
    modal: {
      createTitle: string;
      editTitle: string;
      titleLabel: string;
      titlePlaceholder: string;
      descriptionLabel: string;
      descriptionPlaceholder: string;
      statusLabel: string;
      deadlineLabel: string;
      assigneeLabel: string;
      unassignedOption: string;
      createSubmit: string;
      editSubmit: string;
      titleRequired: string;
      saveError: string;
    };
    deleteDialog: {
      title: string;
      descriptionPrefix: string;
      descriptionSuffix: string;
      confirm: string;
      deleteError: string;
    };
    toast: {
      statusUpdateFailed: string;
      taskCreated: string;
      taskUpdated: string;
      taskDeleted: string;
    };
  };
  chat: {
    launcherLabel: string;
    title: string;
    subtitle: string;
    welcome: string;
    placeholder: string;
    send: string;
    clear: string;
    thinking: string;
    promptsLabel: string;
    prompts: readonly [string, string, string, string];
    errors: {
      notConfigured: string;
      unavailable: string;
      network: string;
    };
  };
}

export const en: Dictionary = {
  common: {
    appName: "MoonTask",
    tagline: "Clear priorities for every sprint",
    cancel: "Cancel",
    close: "Close",
    save: "Save",
    saving: "Saving...",
    delete: "Delete",
    deleting: "Deleting...",
    edit: "Edit",
    loading: "Loading...",
    retry: "Try again",
    languageLabel: "Switch language",
  },
  auth: {
    loginTitle: "Sign in",
    loginSubtitle: "Track tasks, deadlines, and owners in one place.",
    registerTitle: "Create account",
    registerSubtitle: "Create your workspace account to get started.",
    nameLabel: "Full name",
    namePlaceholder: "e.g. Dewi Lestari",
    usernameLabel: "Username",
    usernamePlaceholder: "e.g. budi",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    confirmPasswordLabel: "Confirm password",
    confirmPasswordPlaceholder: "Re-enter your password",
    signIn: "Sign in",
    signingIn: "Signing in...",
    createAccount: "Create account",
    creatingAccount: "Creating account...",
    noAccountPrompt: "New here?",
    registerLink: "Create an account",
    hasAccountPrompt: "Already have an account?",
    loginLink: "Sign in",
    passwordRequirement: "Minimum 8 characters",
    demoButton: "Use demo account",
    logout: "Sign out",
    errors: {
      requiredFields: "Please enter both your username and password.",
      nameTooShort: "Full name must be at least 2 characters.",
      usernameInvalid: "Username must be 3–50 characters using letters, numbers, dots, or underscores.",
      passwordTooShort: "Password must be at least 8 characters.",
      passwordMismatch: "Passwords do not match.",
      invalidCredentials: "Incorrect username or password. Please check and try again.",
      usernameTaken: "That username is already in use. Choose another one.",
      network: "Unable to reach the server. Make sure the backend API is running.",
      generic: "Something went wrong. Please try again.",
    },
  },
  status: {
    Todo: "To Do",
    "In Progress": "In Progress",
    Done: "Done",
  },
  dashboard: {
    loadingWorkspace: "Loading your workspace...",
    loadError: "Could not load tasks from the server.",
    stats: {
      overview: "Overview Panel",
      overviewSubtitle: "Live snapshot of your team's tasks.",
      todo: "To do",
      inProgress: "In progress",
      done: "Done",
      overdue: "Overdue",
      completedLabel: "Completed",
      ofLabel: "of",
      doneLower: "done",
    },
    filters: {
      cardTitle: "Task Controls",
      searchPlaceholder: "Search by title or description...",
      allStatuses: "All statuses",
      allAssignees: "All assignees",
      filtersToggle: "Filters",
      clearFilters: "Reset",
      boardView: "Board",
      listView: "List",
      newTask: "New task",
    },
    board: {
      addInColumn: "Add task to this column",
      emptyColumn: "No tasks in this column",
      dragHint: "Drag card to move status",
    },
    table: {
      title: "Task",
      status: "Status",
      deadline: "Deadline",
      assignee: "Assignee",
      actions: "Actions",
      emptyFiltered: "No tasks match your current filters.",
      emptyWorkspace: "Your workspace has no tasks yet.",
      createFirst: "Create first task",
    },
    card: {
      unassigned: "Unassigned",
      noDeadline: "No deadline",
      dueToday: "Due today",
      overdue: "Overdue",
      statusLabel: "Change status",
      editTask: "Edit task",
      deleteTask: "Delete task",
    },
    modal: {
      createTitle: "Create new task",
      editTitle: "Edit task",
      titleLabel: "Task title",
      titlePlaceholder: "What needs to be done?",
      descriptionLabel: "Description",
      descriptionPlaceholder: "Add context, requirements, or acceptance notes...",
      statusLabel: "Status",
      deadlineLabel: "Deadline",
      assigneeLabel: "Assignee",
      unassignedOption: "Unassigned",
      createSubmit: "Create task",
      editSubmit: "Save changes",
      titleRequired: "Task title is required.",
      saveError: "Could not save task. Please verify your inputs.",
    },
    deleteDialog: {
      title: "Delete task",
      descriptionPrefix: "You are about to permanently delete this task:",
      descriptionSuffix: "This action cannot be undone.",
      confirm: "Delete task",
      deleteError: "Could not delete this task. Please try again.",
    },
    toast: {
      statusUpdateFailed: "Could not update task status. Changes were reverted.",
      taskCreated: "Task created.",
      taskUpdated: "Changes saved.",
      taskDeleted: "Task deleted.",
    },
  },
  chat: {
    launcherLabel: "Open MoonAsk AI assistant",
    title: "MoonAsk",
    subtitle: "Your task companion",
    welcome:
      "Hi! Ask me about unfinished tasks, completion counts, today's deadlines, or who owns a specific task.",
    placeholder: "Ask about your tasks...",
    send: "Send",
    clear: "New chat",
    thinking: "Checking tasks...",
    promptsLabel: "Suggested questions",
    prompts: [
      "Show all unfinished tasks.",
      "How many tasks are already done?",
      "Which tasks are due today?",
      "Who is assigned to Build Kanban Board UI?",
    ],
    errors: {
      notConfigured: "AI assistant is not configured yet. Add GEMINI_API_KEY in .env to enable it.",
      unavailable: "AI assistant could not respond right now. Please try again in a moment.",
      network: "Connection to the server failed. Check that the backend is running.",
    },
  },
};
