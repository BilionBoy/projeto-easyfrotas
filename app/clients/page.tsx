"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Plus, Search, Edit, Trash2, Building2, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import MainLayout from "@/components/layout/main-layout"
import DataTable from "@/components/ui/data-table"
import ClientForm from "@/components/forms/client-form"

export default function ClientManagement() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingClient, setEditingClient] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    loadClients()
  }, [])

  const loadClients = () => {
    const savedClients = localStorage.getItem("frotaeasy_clients")
    if (savedClients) {
      setClients(JSON.parse(savedClients))
    }
  }

  const handleDeleteClient = (clientId: string) => {
    const updatedClients = clients.filter((client: any) => client.id !== clientId)
    localStorage.setItem("frotaeasy_clients", JSON.stringify(updatedClients))
    setClients(updatedClients)

    toast({
      title: "Cliente removido!",
      description: "O cliente foi removido com sucesso.",
    })
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: "Ativo", class: "status-active" },
      inactive: { label: "Inativo", class: "status-inactive" },
      blocked: { label: "Bloqueado", class: "status-maintenance" },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.active

    return (
      <span className={`px-2 py-1 rounded-full text-white text-xs font-medium ${config.class}`}>{config.label}</span>
    )
  }

  const getClientTypeBadge = (type: string) => {
    const typeConfig = {
      individual: { label: "Pessoa Física", class: "bg-blue-500" },
      company: { label: "Pessoa Jurídica", class: "bg-purple-500" },
    }

    const config = typeConfig[type as keyof typeof typeConfig] || typeConfig.individual

    return (
      <span className={`px-2 py-1 rounded-full text-white text-xs font-medium ${config.class}`}>{config.label}</span>
    )
  }

  const filteredClients = clients.filter(
    (client: any) =>
      client.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.document?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const columns = [
    { key: "name", label: "Nome/Razão Social" },
    { key: "document", label: "CPF/CNPJ" },
    {
      key: "type",
      label: "Tipo",
      render: (value: string) => getClientTypeBadge(value),
    },
    { key: "email", label: "E-mail" },
    { key: "phone", label: "Telefone" },
    {
      key: "status",
      label: "Status",
      render: (value: string) => getStatusBadge(value),
    },
    {
      key: "actions",
      label: "Ações",
      render: (_: any, client: any) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setEditingClient(client)
              setShowForm(true)
            }}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="destructive" onClick={() => handleDeleteClient(client.id)}>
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
            <h1 className="text-3xl font-bold text-foreground mb-2">Gestão de Clientes</h1>
            <p className="text-muted-foreground">Gerencie sua carteira de clientes</p>
          </div>
          <Button
            onClick={() => {
              setEditingClient(null)
              setShowForm(true)
            }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Novo Cliente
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
              placeholder="Buscar por nome, documento ou e-mail..."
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
              <Building2 className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold text-foreground">{clients.length}</p>
                <p className="text-muted-foreground text-sm">Total de Clientes</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full status-active flex items-center justify-center">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {clients.filter((c: any) => c.status === "active").length}
                </p>
                <p className="text-muted-foreground text-sm">Ativos</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {clients.filter((c: any) => c.type === "company").length}
                </p>
                <p className="text-muted-foreground text-sm">Empresas</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {clients.filter((c: any) => c.type === "individual").length}
                </p>
                <p className="text-muted-foreground text-sm">Pessoas Físicas</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <DataTable
            data={filteredClients}
            columns={columns}
            loading={loading}
            emptyMessage="Nenhum cliente encontrado"
          />
        </motion.div>

        {showForm && (
          <ClientForm
            client={editingClient}
            onClose={() => {
              setShowForm(false)
              setEditingClient(null)
            }}
            onSave={() => {
              setShowForm(false)
              setEditingClient(null)
              loadClients()
            }}
          />
        )}
      </div>
    </MainLayout>
  )
}
