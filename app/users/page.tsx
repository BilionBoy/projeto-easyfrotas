"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Plus, Search, Edit, Trash2, Users, UserCheck, Shield, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import MainLayout from "@/components/layout/main-layout"
import DataTable from "@/components/ui/data-table"
import UserForm from "@/components/forms/user-form"

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = () => {
    const savedUsers = localStorage.getItem("frotaeasy_users")
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers))
    }
  }

  const handleDeleteUser = (userId: string) => {
    const updatedUsers = users.filter((user: any) => user.id !== userId)
    localStorage.setItem("frotaeasy_users", JSON.stringify(updatedUsers))
    setUsers(updatedUsers)

    toast({
      title: "Usuário removido!",
      description: "O usuário foi removido com sucesso.",
    })
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: "Ativo", class: "status-active" },
      inactive: { label: "Inativo", class: "status-inactive" },
      suspended: { label: "Suspenso", class: "status-maintenance" },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive

    return (
      <span className={`px-2 py-1 rounded-full text-white text-xs font-medium ${config.class}`}>{config.label}</span>
    )
  }

  const getRoleBadge = (role: string) => {
    const roleConfig = {
      admin: { label: "Administrador", class: "bg-red-500" },
      editor: { label: "Editor", class: "bg-blue-500" },
      viewer: { label: "Visualizador", class: "bg-gray-500" },
    }

    const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.viewer

    return (
      <span className={`px-2 py-1 rounded-full text-white text-xs font-medium ${config.class}`}>{config.label}</span>
    )
  }

  const filteredUsers = users.filter(
    (user: any) =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const columns = [
    { key: "name", label: "Nome" },
    { key: "email", label: "E-mail" },
    {
      key: "role",
      label: "Função",
      render: (value: string) => getRoleBadge(value),
    },
    {
      key: "status",
      label: "Status",
      render: (value: string) => getStatusBadge(value),
    },
    {
      key: "lastLogin",
      label: "Último Acesso",
      render: (value: string) => {
        if (!value) return "Nunca"
        return new Date(value).toLocaleDateString("pt-BR")
      },
    },
    {
      key: "actions",
      label: "Ações",
      render: (_: any, user: any) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setEditingUser(user)
              setShowForm(true)
            }}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="destructive" onClick={() => handleDeleteUser(user.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <MainLayout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Gestão de Usuários</h1>
            <p className="text-muted-foreground">Gerencie usuários e permissões do sistema</p>
          </div>
          <Button
            onClick={() => {
              setEditingUser(null)
              setShowForm(true)
            }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Novo Usuário
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-effect rounded-2xl p-6"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar por nome, e-mail ou função..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input w-full pl-10 pr-4 py-3 rounded-lg focus:outline-none"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <Users className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold text-foreground">{users.length}</p>
                <p className="text-muted-foreground text-sm">Total de Usuários</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full status-active flex items-center justify-center">
                <UserCheck className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {users.filter((u: any) => u.status === "active").length}
                </p>
                <p className="text-muted-foreground text-sm">Ativos</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {users.filter((u: any) => u.role === "admin").length}
                </p>
                <p className="text-muted-foreground text-sm">Administradores</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center">
                <Eye className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {users.filter((u: any) => u.role === "viewer").length}
                </p>
                <p className="text-muted-foreground text-sm">Visualizadores</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <DataTable data={filteredUsers} columns={columns} emptyMessage="Nenhum usuário encontrado" />
        </motion.div>

        {showForm && (
          <UserForm
            user={editingUser}
            onClose={() => {
              setShowForm(false)
              setEditingUser(null)
            }}
            onSave={() => {
              setShowForm(false)
              setEditingUser(null)
              loadUsers()
            }}
          />
        )}
      </div>
    </MainLayout>
  )
}
