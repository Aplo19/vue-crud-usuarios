const { createApp } = Vue;

createApp({
  data() {
    return {
      users: [],
      loading: true,
      formMode: "create",
      form: {
        id: null,
        name: "",
        username: "",
        email: "",
        phone: "",
      },
      errors: {
        name: false,
        username: false,
        email: false,
        phone: false,
      },
      modalInstance: null,
    };
  },
  mounted() {
    this.modalInstance = new bootstrap.Modal(document.getElementById("userModal"));
    this.fetchUsers();
  },
  methods: {
    async fetchUsers() {
      this.loading = true;
      try {
        const response = await fetch("https://jsonplaceholder.typicode.com/users");
        const data = await response.json();
        this.users = Array.isArray(data) ? data : [];
      } catch (error) {
        console.error("Error al obtener usuarios", error);
        this.users = [];
      } finally {
        this.loading = false;
      }
    },
    openCreate() {
      this.formMode = "create";
      this.resetForm();
      this.modalInstance.show();
    },
    openEdit(user) {
      this.formMode = "edit";
      this.form = { ...user };
      this.clearErrors();
      this.modalInstance.show();
    },
    saveUser() {
      if (!this.validateForm()) {
        return;
      }

      if (this.formMode === "create") {
        const newId = this.getNextId();
        const newUser = { ...this.form, id: newId };
        this.users.push(newUser);
      } else {
        const index = this.users.findIndex((user) => user.id === this.form.id);
        if (index !== -1) {
          this.users.splice(index, 1, { ...this.form });
        }
      }

      this.modalInstance.hide();
      this.resetForm();
    },
    confirmDelete(user) {
      const ok = confirm(`¿Eliminar a ${user.name}?`);
      if (ok) {
        this.users = this.users.filter((item) => item.id !== user.id);
      }
    },
    validateForm() {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      this.errors.name = !this.form.name;
      this.errors.username = !this.form.username;
      this.errors.email = !emailRegex.test(this.form.email);
      this.errors.phone = !this.form.phone;

      return !this.errors.name && !this.errors.username && !this.errors.email && !this.errors.phone;
    },
    resetForm() {
      this.form = {
        id: null,
        name: "",
        username: "",
        email: "",
        phone: "",
      };
      this.clearErrors();
    },
    clearErrors() {
      this.errors = {
        name: false,
        username: false,
        email: false,
        phone: false,
      };
    },
    getNextId() {
      const ids = this.users.map((user) => Number(user.id)).filter((id) => !Number.isNaN(id));
      if (ids.length === 0) {
        return 1;
      }
      return Math.max(...ids) + 1;
    },
  },
}).mount("#app");
