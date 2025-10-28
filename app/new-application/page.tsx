"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "../../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { ArrowLeft, ArrowRight, FileText, Download } from "lucide-react"
import { toast } from "sonner"
import { coerceDate, toISODateStringLocal } from "../../lib/utils"
import { useRouter } from "next/navigation"

const formSchema = z
  .object({
    propertyOwnerName: z.string().min(2, "Property owner name must be at least 2 characters"),
    propertyOwnerAddress: z.string().min(10, "Property owner address must be at least 10 characters"),
    tenantName: z.string().min(2, "Tenant name must be at least 2 characters"),
    propertyAddress: z.string().min(10, "Property address must be at least 10 characters"),
    evictionReason: z.string().min(1, "Please select an eviction reason"),
    noticeDate: z.string().refine((val) => {
      const date = coerceDate(val)
      if (!date) return false
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return date >= today
    }, "Notice date must be today or a future date"),
    noticePeriod: z.string().refine((val) => {
      const num = Number.parseInt(val)
      return !isNaN(num) && num > 0 && num <= 90
    }, "Notice period must be between 1 and 90 days"),
    cureDeadline: z.string().refine((val) => {
      const date = coerceDate(val)
      return date !== null
    }, "Please enter a valid cure deadline date"),
  })
  .refine(
    (data) => {
      const noticeDate = coerceDate(data.noticeDate)
      const cureDeadline = coerceDate(data.cureDeadline)

      if (!noticeDate || !cureDeadline) return false

      const daysDiff = Math.floor((cureDeadline.getTime() - noticeDate.getTime()) / (1000 * 60 * 60 * 24))

      if (data.evictionReason === "non-payment" && daysDiff < 10) {
        return false
      }

      return daysDiff >= 0
    },
    {
      message: "Cure deadline must be at least 10 days from notice date for non-payment cases",
      path: ["cureDeadline"],
    },
  )

type FormData = z.infer<typeof formSchema>

const EVICTION_REASONS = [
  { value: "non-payment", label: "Non-Payment of Rent" },
  { value: "lease-violation", label: "Lease Violation" },
  { value: "property-damage", label: "Property Damage" },
  { value: "illegal-activity", label: "Illegal Activity" },
  { value: "lease-expiration", label: "Lease Expiration (No Renewal)" },
  { value: "owner-occupancy", label: "Owner/Family Member Occupancy" },
]

export default function NewApplication() {
  const [step, setStep] = useState(1)
  const [isClient, setIsClient] = useState(false)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    trigger,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      propertyOwnerName: "",
      propertyOwnerAddress: "",
      tenantName: "",
      propertyAddress: "",
      evictionReason: "",
      noticeDate: "",
      noticePeriod: "30",
      cureDeadline: "",
    },
  })

  useEffect(() => {
    setIsClient(true)

    // Load draft from localStorage
    if (typeof window !== "undefined") {
      const draft = localStorage.getItem("eviction_notice_draft")
      if (draft) {
        try {
          const draftData = JSON.parse(draft)
          Object.keys(draftData).forEach((key) => {
            setValue(key as keyof FormData, draftData[key])
          })
          toast.info("Draft loaded from previous session")
        } catch (error) {
          console.error("Error loading draft:", error)
        }
      }
    }
  }, [setValue])

  const formValues = watch()
  useEffect(() => {
    if (isClient && typeof window !== "undefined") {
      const timer = setTimeout(() => {
        localStorage.setItem("eviction_notice_draft", JSON.stringify(formValues))
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [formValues, isClient])

  useEffect(() => {
    const noticeDate = watch("noticeDate")
    const noticePeriod = watch("noticePeriod")

    if (noticeDate && noticePeriod) {
      const date = coerceDate(noticeDate)
      const days = Number.parseInt(noticePeriod)

      if (date && !isNaN(days)) {
        const cureDate = new Date(date)
        cureDate.setDate(cureDate.getDate() + days)
        setValue("cureDeadline", toISODateStringLocal(cureDate))
      }
    }
  }, [watch("noticeDate"), watch("noticePeriod"), setValue, watch])

  const nextStep = async () => {
    let fieldsToValidate: (keyof FormData)[] = []

    if (step === 1) {
      fieldsToValidate = ["propertyOwnerName", "propertyOwnerAddress"]
    } else if (step === 2) {
      fieldsToValidate = ["tenantName", "propertyAddress"]
    } else if (step === 3) {
      fieldsToValidate = ["evictionReason", "noticeDate", "noticePeriod", "cureDeadline"]
    }

    const isValid = await trigger(fieldsToValidate)

    if (isValid) {
      setStep(step + 1)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } else {
      toast.error("Please fix the errors before continuing")
    }
  }

  const prevStep = () => {
    setStep(step - 1)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const onSubmit = (data: FormData) => {
    if (!isClient || typeof window === "undefined") return

    try {
      // Generate unique application ID
      const applicationId = `EVN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

      // Save to localStorage
      const application = {
        id: applicationId,
        ...data,
        status: "completed",
        createdTime: new Date().toISOString(),
        title: "Eviction Notice",
        description: `Eviction notice for ${data.tenantName} at ${data.propertyAddress}`,
      }

      const existingApplications = localStorage.getItem("quantum_applications")
      const applications = existingApplications ? JSON.parse(existingApplications) : []
      applications.push(application)
      localStorage.setItem("quantum_applications", JSON.stringify(applications))

      // Clear draft
      localStorage.removeItem("eviction_notice_draft")

      toast.success("Eviction notice generated successfully!", {
        description: `Application ID: ${applicationId}`,
        duration: 5000,
      })

      // Move to review step
      setStep(4)
    } catch (error) {
      console.error("Error saving application:", error)
      toast.error("Failed to save application. Please try again.")
    }
  }

  const downloadPDF = () => {
    toast.info("PDF generation feature coming soon!")
  }

  const createNew = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("eviction_notice_draft")
    }
    window.location.reload()
  }

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 py-12 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading form...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4 shadow-lg">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Generate Eviction Notice</h1>
          <p className="text-gray-600 dark:text-gray-300">Pennsylvania Landlord-Tenant Law Compliant</p>
        </div>

        {/* Progress Indicator */}
        {step < 4 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      s <= step
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {s}
                  </div>
                  {s < 3 && (
                    <div className={`flex-1 h-1 mx-2 ${s < step ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
              <span>Property Owner</span>
              <span>Tenant Info</span>
              <span>Eviction Details</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Step 1: Property Owner Information */}
          {step === 1 && (
            <Card className="shadow-xl border-0 bg-white dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Property Owner Information</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Enter the landlord or property owner details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="propertyOwnerName" className="text-gray-900 dark:text-white">
                    Full Legal Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="propertyOwnerName"
                    {...register("propertyOwnerName")}
                    placeholder="John Doe"
                    className={errors.propertyOwnerName ? "border-red-500" : ""}
                  />
                  {errors.propertyOwnerName && (
                    <p className="text-sm text-red-500">{errors.propertyOwnerName.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="propertyOwnerAddress" className="text-gray-900 dark:text-white">
                    Mailing Address <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="propertyOwnerAddress"
                    {...register("propertyOwnerAddress")}
                    placeholder="123 Main St, Pittsburgh, PA 15201"
                    className={errors.propertyOwnerAddress ? "border-red-500" : ""}
                  />
                  {errors.propertyOwnerAddress && (
                    <p className="text-sm text-red-500">{errors.propertyOwnerAddress.message}</p>
                  )}
                </div>

                <div className="flex justify-end">
                  <Button type="button" onClick={nextStep} size="lg">
                    Next Step
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Tenant Information */}
          {step === 2 && (
            <Card className="shadow-xl border-0 bg-white dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Tenant Information</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Enter the tenant and rental property details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="tenantName" className="text-gray-900 dark:text-white">
                    Tenant Full Legal Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="tenantName"
                    {...register("tenantName")}
                    placeholder="Jane Smith"
                    className={errors.tenantName ? "border-red-500" : ""}
                  />
                  {errors.tenantName && <p className="text-sm text-red-500">{errors.tenantName.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="propertyAddress" className="text-gray-900 dark:text-white">
                    Rental Property Address <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="propertyAddress"
                    {...register("propertyAddress")}
                    placeholder="456 Oak Ave, Philadelphia, PA 19103"
                    className={errors.propertyAddress ? "border-red-500" : ""}
                  />
                  {errors.propertyAddress && <p className="text-sm text-red-500">{errors.propertyAddress.message}</p>}
                </div>

                <div className="flex justify-between">
                  <Button type="button" onClick={prevStep} variant="outline" size="lg">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Previous
                  </Button>
                  <Button type="button" onClick={nextStep} size="lg">
                    Next Step
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Eviction Details */}
          {step === 3 && (
            <Card className="shadow-xl border-0 bg-white dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Eviction Details</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Specify the reason and timeline for eviction
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="evictionReason" className="text-gray-900 dark:text-white">
                    Eviction Reason <span className="text-red-500">*</span>
                  </Label>
                  <Select value={watch("evictionReason")} onValueChange={(value) => setValue("evictionReason", value)}>
                    <SelectTrigger className={errors.evictionReason ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select a reason" />
                    </SelectTrigger>
                    <SelectContent>
                      {EVICTION_REASONS.map((reason) => (
                        <SelectItem key={reason.value} value={reason.value}>
                          {reason.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.evictionReason && <p className="text-sm text-red-500">{errors.evictionReason.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="noticeDate" className="text-gray-900 dark:text-white">
                      Notice Date <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="noticeDate"
                      type="date"
                      {...register("noticeDate")}
                      className={errors.noticeDate ? "border-red-500" : ""}
                    />
                    {errors.noticeDate && <p className="text-sm text-red-500">{errors.noticeDate.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="noticePeriod" className="text-gray-900 dark:text-white">
                      Notice Period (Days) <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="noticePeriod"
                      type="number"
                      {...register("noticePeriod")}
                      placeholder="30"
                      min="1"
                      max="90"
                      className={errors.noticePeriod ? "border-red-500" : ""}
                    />
                    {errors.noticePeriod && <p className="text-sm text-red-500">{errors.noticePeriod.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cureDeadline" className="text-gray-900 dark:text-white">
                    Cure Deadline <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="cureDeadline"
                    type="date"
                    {...register("cureDeadline")}
                    className={errors.cureDeadline ? "border-red-500" : ""}
                  />
                  {errors.cureDeadline && <p className="text-sm text-red-500">{errors.cureDeadline.message}</p>}
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    For non-payment cases, must be at least 10 days from notice date
                  </p>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <p className="text-sm text-blue-900 dark:text-blue-200">
                    <strong>PA Law Notice:</strong> Notice periods vary by eviction reason. Non-payment typically
                    requires 10-30 days. Lease violations may require 30 days. Consult with an attorney for specific
                    requirements.
                  </p>
                </div>

                <div className="flex justify-between">
                  <Button type="button" onClick={prevStep} variant="outline" size="lg">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Previous
                  </Button>
                  <Button type="submit" size="lg">
                    Generate Notice
                    <FileText className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Success / Review */}
          {step === 4 && (
            <Card className="shadow-xl border-0 bg-white dark:bg-gray-800">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <CardTitle className="text-2xl text-gray-900 dark:text-white">Eviction Notice Generated!</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Your legally compliant eviction notice is ready
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Notice Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Property Owner:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{watch("propertyOwnerName")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Tenant:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{watch("tenantName")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Property:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{watch("propertyAddress")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Reason:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {EVICTION_REASONS.find((r) => r.value === watch("evictionReason"))?.label}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Notice Date:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{watch("noticeDate")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Cure Deadline:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{watch("cureDeadline")}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <Button onClick={downloadPDF} size="lg" className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={createNew} variant="outline" size="lg" className="w-full bg-transparent">
                    Create Another Notice
                  </Button>
                  <Button
                    onClick={() => router.push("/track-application")}
                    variant="outline"
                    size="lg"
                    className="w-full"
                  >
                    Track This Notice
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </form>
      </div>
    </div>
  )
}
