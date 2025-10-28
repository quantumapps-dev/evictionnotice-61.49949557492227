"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { Badge } from "../../components/ui/badge"
import { Search, Calendar, FileText, User, Home } from "lucide-react"

interface Application {
  id: string
  status: string
  createdTime: string
  title: string
  description?: string
  propertyOwnerName?: string
  tenantName?: string
  propertyAddress?: string
  evictionReason?: string
  noticeDate?: string
  cureDeadline?: string
}

export default function TrackApplication() {
  const [applicationId, setApplicationId] = useState("")
  const [application, setApplication] = useState<Application | null>(null)
  const [isSearched, setIsSearched] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    } catch {
      return dateString
    }
  }

  const searchApplication = () => {
    if (!applicationId.trim() || !isClient) return

    setIsLoading(true)
    setIsSearched(true)

    setTimeout(() => {
      try {
        if (typeof window !== "undefined") {
          const storedApplications = localStorage.getItem("quantum_applications")
          if (storedApplications) {
            const applications: Application[] = JSON.parse(storedApplications)
            const foundApplication = applications.find((app) => app.id === applicationId.trim())
            setApplication(foundApplication || null)
          } else {
            setApplication(null)
          }
        }
      } catch (error) {
        console.error("Error reading from localStorage:", error)
        setApplication(null)
      }
      setIsLoading(false)
    }, 500)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      searchApplication()
    }
  }

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 py-12 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Track Your Eviction Notice</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">Enter your notice ID to view details and status</p>
        </div>

        {/* Search Section */}
        <Card className="mb-8 shadow-lg border-0 bg-white dark:bg-gray-800">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl text-gray-900 dark:text-white">Find Your Notice</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Enter your unique notice ID below
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Input
                type="text"
                placeholder="e.g., EVN-1234567890-ABC123"
                value={applicationId}
                onChange={(e) => setApplicationId(e.target.value)}
                onKeyPress={handleKeyPress}
                className="text-center text-lg py-3 border-2 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                disabled={isLoading}
              />
            </div>
            <Button
              onClick={searchApplication}
              disabled={isLoading || !applicationId.trim()}
              className="w-full py-3 text-lg"
              size="lg"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Searching...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5 mr-2" />
                  Track Notice
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results Section */}
        {isSearched && (
          <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">Search Results</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600 dark:text-gray-300">Searching for your notice...</p>
                </div>
              ) : application ? (
                <div className="space-y-6">
                  {/* Application Found */}
                  <div className="border border-green-200 dark:border-green-700 bg-green-50 dark:bg-green-900/20 rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Eviction Notice</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                          Notice ID: <span className="font-mono font-medium">{application.id}</span>
                        </p>
                      </div>
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        <FileText className="w-4 h-4 mr-1" />
                        GENERATED
                      </Badge>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <User className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Property Owner</p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{application.propertyOwnerName}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <User className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Tenant</p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{application.tenantName}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Home className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Property Address</p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{application.propertyAddress}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Calendar className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Notice Date</p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {application.noticeDate ? formatDate(application.noticeDate) : "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Calendar className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Cure Deadline</p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {application.cureDeadline ? formatDate(application.cureDeadline) : "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-green-200 dark:border-green-700">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Generated on {formatDate(application.createdTime)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Notice Not Found</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    We couldn't find a notice with the ID "{applicationId}".
                  </p>
                  <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
                    <p>Please check:</p>
                    <ul className="list-disc list-inside space-y-1 max-w-md mx-auto">
                      <li>The notice ID is correct</li>
                      <li>The notice was generated on this device</li>
                      <li>Your browser's local storage hasn't been cleared</li>
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
