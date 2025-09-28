"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Plus, Search, Edit, Trash2, DollarSign, TrendingUp, TrendingDown, Fuel } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import MainLayout from "@/components/layout/main-layout"
import DataTable from "@/components/ui/data-table"
import ExpenseForm from "@/components/forms/expense-form"

export default function FinancialManagement() {
  const [expenses, setExpenses] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("overview")
  const { toast } = useToast()

  useEffect(() => {
    loadExpenses()
  }, [])

  const loadExpenses = () => {
    const savedExpenses = localStorage.getItem("frotaeasy_expenses")
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses))
    }
  }

  const handleDeleteExpense = (expenseId: string) => {
    const updatedExpenses = expenses.filter((expense: any) => expense.id !== expenseId)
    localStorage.setItem("frotaeasy_expenses", JSON.stringify(updatedExpenses))
    setExpenses(updatedExpenses)

    toast({
      title: "Despesa removida!",
      description: "A despesa foi removida com sucesso.",
    })
  }

  const getExpenseTypeBadge = (type: string) => {
    const typeConfig = {
      fuel: { label: "Combustível", class: "bg-orange-500" },
      maintenance: { label: "Manutenção", class: "bg-red-500" },
      insurance: { label: "Seguro", class: "bg-blue-500" },
      rental: { label: "Aluguel Terceiros", class: "bg-purple-500" },
      other: { label: "Outros", class: "bg-gray-500" },
    }

    const config = typeConfig[type as keyof typeof typeConfig] || typeConfig.other

    return (
      <span className={`px-2 py-1 rounded-full text-white text-xs font-medium ${config.class}`}>{config.label}</span>
    )
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value || 0)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "-"
    return new Date(dateString).toLocaleDateString("pt-BR")
  }

  // Calculate financial metrics
  const rentals = JSON.parse(localStorage.getItem("frotaeasy_rentals") || "[]")
  const totalRevenue = rentals
    .filter((r: any) => r.status === "active" || r.status === "completed")
    .reduce((sum: number, rental: any) => sum + (rental.totalValue || 0), 0)

  const totalExpenses = expenses.reduce((sum: number, expense: any) => sum + (expense.amount || 0), 0)
  const netProfit = totalRevenue - totalExpenses

  const fuelExpenses = expenses
    .filter((e: any) => e.type === "fuel")
    .reduce((sum: number, expense: any) => sum + (expense.amount || 0), 0)

  const maintenanceExpenses = expenses
    .filter((e: any) => e.type === "maintenance")
    .reduce((sum: number, expense: any) => sum + (expense.amount || 0), 0)

  const filteredExpenses = expenses.filter(
    (expense: any) =>
      expense.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.vehicleModel?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const columns = [
    {
      key: "date",
      label: "Data",
      render: (value: string) => formatDate(value),
    },
    {
      key: "type",
      label: "Tipo",
      render: (value: string) => getExpenseTypeBadge(value),
    },
    { key: "description", label: "Descrição" },
    { key: "vehicleModel", label: "Veículo" },
    {
      key: "amount",
      label: "Valor",
      render: (value: number) => formatCurrency(value),
    },
    {
      key: "actions",
      label: "Ações",
      render: (_: any, expense: any) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setEditingExpense(expense)
              setShowForm(true)
            }}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="destructive" onClick={() => handleDeleteExpense(expense.id)}>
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
            <h1 className="text-3xl font-bold text-foreground mb-2">Gestão Financeira</h1>
            <p className="text-muted-foreground">Controle receitas, despesas e lucratividade</p>
          </div>
          <Button
            onClick={() => {
              setEditingExpense(null)
              setShowForm(true)
            }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Despesa
          </Button>
        </motion.div>

        {/* Financial Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-8 h-8 text-green-400" />
              <div>
                <p className="text-xl font-bold text-foreground">{formatCurrency(totalRevenue)}</p>
                <p className="text-muted-foreground text-sm">Receita Total</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <TrendingDown className="w-8 h-8 text-red-400" />
              <div>
                <p className="text-xl font-bold text-foreground">{formatCurrency(totalExpenses)}</p>
                <p className="text-muted-foreground text-sm">Despesas Total</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <DollarSign className={`w-8 h-8 ${netProfit >= 0 ? "text-green-400" : "text-red-400"}`} />
              <div>
                <p className={`text-xl font-bold ${netProfit >= 0 ? "text-green-400" : "text-red-400"}`}>
                  {formatCurrency(netProfit)}
                </p>
                <p className="text-muted-foreground text-sm">Lucro Líquido</p>
              </div>
            </div>
          </div>

          <div className="metric-card rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <Fuel className="w-8 h-8 text-orange-400" />
              <div>
                <p className="text-xl font-bold text-foreground">{formatCurrency(fuelExpenses)}</p>
                <p className="text-muted-foreground text-sm">Combustível</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-effect rounded-2xl p-6"
        >
          <div className="flex space-x-4 mb-6">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === "overview"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Visão Geral
            </button>
            <button
              onClick={() => setActiveTab("expenses")}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === "expenses"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Despesas
            </button>
            <button
              onClick={() => setActiveTab("revenue")}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === "revenue"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Receitas
            </button>
          </div>

          {activeTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Despesas por Categoria</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Combustível</span>
                    <span className="text-foreground font-medium">{formatCurrency(fuelExpenses)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Manutenção</span>
                    <span className="text-foreground font-medium">{formatCurrency(maintenanceExpenses)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Indicadores</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Margem de Lucro</span>
                    <span className="text-foreground font-medium">
                      {totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : 0}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total de Despesas</span>
                    <span className="text-foreground font-medium">{expenses.length}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "expenses" && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar despesas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-input w-full pl-10 pr-4 py-3 rounded-lg focus:outline-none"
                />
              </div>

              <DataTable data={filteredExpenses} columns={columns} emptyMessage="Nenhuma despesa encontrada" />
            </div>
          )}

          {activeTab === "revenue" && (
            <div className="text-center py-8">
              <DollarSign className="w-16 h-16 text-green-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">Receitas</h3>
              <p className="text-muted-foreground mb-4">
                As receitas são calculadas automaticamente com base nas locações ativas e finalizadas.
              </p>
              <p className="text-2xl font-bold text-green-400">{formatCurrency(totalRevenue)}</p>
            </div>
          )}
        </motion.div>

        {/* Expense Form */}
        {showForm && (
          <ExpenseForm
            expense={editingExpense}
            onClose={() => {
              setShowForm(false)
              setEditingExpense(null)
            }}
            onSave={() => {
              setShowForm(false)
              setEditingExpense(null)
              loadExpenses()
            }}
          />
        )}
      </div>
    </MainLayout>
  )
}
