"use client"

import Link from "next/link"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { FileText, Search, Scale, Shield, CheckCircle } from "lucide-react"

export default function Home() {
  return (
    <div className="bg-gradient-to-b from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-2xl mb-6 shadow-lg">
            <Scale className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6 text-balance">
            Pennsylvania Eviction Notice Generator
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8 text-pretty">
            Generate legally compliant eviction notices that meet Pennsylvania landlord-tenant law requirements. Fast,
            accurate, and professionally formatted.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/new-application">
              <Button size="lg" className="text-lg px-8 py-6">
                <FileText className="w-5 h-5 mr-2" />
                Generate Notice
              </Button>
            </Link>
            <Link href="/track-application">
              <Button variant="outline" size="lg" className="text-lg px-8 py-6 bg-transparent">
                <Search className="w-5 h-5 mr-2" />
                Track Notice
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <Card className="hover:shadow-xl transition-shadow bg-white dark:bg-gray-800 border-0 shadow-lg">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle className="text-gray-900 dark:text-white">PA Law Compliant</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300">
                All notices meet Pennsylvania landlord-tenant law requirements with proper legal language
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-xl transition-shadow bg-white dark:bg-gray-800 border-0 shadow-lg">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle className="text-gray-900 dark:text-white">PDF Generation</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300">
                Download professionally formatted PDF documents ready for service to tenants
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-xl transition-shadow bg-white dark:bg-gray-800 border-0 shadow-lg">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-4">
                <CheckCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle className="text-gray-900 dark:text-white">Easy Process</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300">
                Simple step-by-step wizard guides you through all required information
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* How It Works */}
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-gray-900 dark:text-white mb-2">How It Works</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Generate your eviction notice in three simple steps
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  1
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Enter Information</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Fill out property owner, tenant, and eviction details
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  2
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Review & Generate</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Verify all information and generate your notice
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  3
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Download PDF</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Download and serve the legally compliant notice
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Legal Disclaimer */}
        <div className="mt-12 p-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
          <p className="text-sm text-amber-900 dark:text-amber-200 text-center">
            <strong>Legal Disclaimer:</strong> This tool generates eviction notices based on Pennsylvania law. It is
            recommended to consult with a qualified attorney for legal advice specific to your situation.
          </p>
        </div>
      </div>
    </div>
  )
}
