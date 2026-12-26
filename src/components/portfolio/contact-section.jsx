import { useState, createElement } from 'react'
import { useParams } from 'react-router-dom'
import { submitContactForm, resolveIcon } from '@/helper/functions'
import { toast } from 'sonner'

// UI Components
import { Button } from '@/components/ui/button'
import { SectionHeader } from '@/components/portfolio/section-header'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
  FieldContent,
} from '@/components/ui/field'
import { Loader2 } from 'lucide-react'
import { sectionCopy } from './sections'

export function ContactSection({ data, isDefaultPortfolio, preview }) {
  const { token, index = 1 } = useParams()

  
  // Safely extract data from the API payload
  const contactCopy = sectionCopy(data, 'contact', isDefaultPortfolio)
  
  const rawMethods = data.contactMethods || data.contact_methods || []
  const email = data.personalInfo.email
  const contactMethods = !rawMethods.length && email ? [{ label: 'Email', value: email, href: `mailto:${email}` }] : rawMethods
  
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    priority: "0", 
    message: "",
    for_work: false, 
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }))
  }

  const handleSelectChange = (value) => {
    setFormData((prev) => ({ ...prev, priority: value }))
    if (errors.priority) setErrors((prev) => ({ ...prev, priority: null }))
  }

  const handleCheckboxChange = (checked) => {
    setFormData((prev) => ({ ...prev, for_work: checked }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (preview) return
    setLoading(true)
    setErrors({})

    try {
      const payload = {
        ...formData,
        priority: parseInt(formData.priority, 10)
      }

      await submitContactForm(payload, token, Number(index))
      toast.success("Message sent successfully!")
      
      setFormData({
        name: "",
        email: "",
        phone: "",
        priority: "0", 
        message: "",
        for_work: false,
      })
    } catch (err) {
      if (err?.details && typeof err.details === 'object') {
        setErrors(err.details)
        toast.error("Please fix the errors in the form.")
      } else {
        toast.error(err.message || err || "Failed to send message.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contact" className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <div>
        <SectionHeader eyebrow={contactCopy.eyebrow} title={contactCopy.title || 'Get in touch'} description={contactCopy.description}/>
        <div className="mt-8 divide-y">
          {contactMethods.map(({label,value,href,icon,icon_name},i) => <a key={i} href={href || undefined} className="flex items-center gap-4 py-4 hover:text-primary">
            {createElement(resolveIcon(icon || icon_name || 'Mail'), {className:'size-5 shrink-0'})}
            <div><p className="overline mb-1">{label}</p>{value}</div>
          </a>)}
        </div>
      </div>
      <div className="rounded-2xl border p-5 sm:p-8">
        <form onSubmit={handleSubmit} className="relative z-10 flex h-full flex-col justify-between">
          <FieldGroup className="grid gap-6 sm:grid-cols-2">
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name" className="text-sm font-semibold tracking-wide">Name</FieldLabel>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="h-12 rounded-xl border-border px-4 text-base transition-colors focus-visible:border-primary focus-visible:bg-card/50 focus-visible:ring-2 focus-visible:ring-primary/40 shadow-md"
                placeholder={"Your name"}
                required
              />
              {errors.name && <FieldError>{errors.name}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.email}>
              <FieldLabel htmlFor="email" className="text-sm font-semibold tracking-wide">Email</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="h-12 rounded-xl border-border px-4 text-base transition-colors focus-visible:border-primary focus-visible:bg-card/50 focus-visible:ring-2 focus-visible:ring-primary/40 shadow-md"
                placeholder={"hello@example.com"}
                required
              />
              {errors.email && <FieldError>{errors.email}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.phone}>
              <FieldLabel htmlFor="phone" className="text-sm font-semibold tracking-wide">Phone (Optional)</FieldLabel>
              <Input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className="h-12 rounded-xl border-border px-4 text-base transition-colors focus-visible:border-primary focus-visible:bg-card/50 focus-visible:ring-2 focus-visible:ring-primary/40 shadow-md"
                placeholder="+1 (555) 000-0000"
              />
              {errors.phone && <FieldError>{errors.phone}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.priority}>
              <FieldLabel htmlFor="priority" className="text-sm font-semibold tracking-wide">Urgency</FieldLabel>
              <Select value={formData.priority} onValueChange={handleSelectChange}>
                <SelectTrigger id="priority" className="h-12 rounded-xl border-border px-4 text-base transition-colors focus:border-primary focus:bg-card/50 focus:ring-2 focus:ring-primary/40 shadow-md">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent className="border-border/40 bg-background/95 backdrop-blur-md">
                  <SelectItem value="0">Low</SelectItem>
                  <SelectItem value="1">Medium</SelectItem>
                  <SelectItem value="2">High</SelectItem>
                  <SelectItem value="3">Urgent</SelectItem>
                </SelectContent>
              </Select>
              {errors.priority && <FieldError>{errors.priority}</FieldError>}
            </Field>

            <Field className="sm:col-span-2" data-invalid={!!errors.message}>
              <FieldLabel htmlFor="message" className="text-sm font-semibold tracking-wide">Message</FieldLabel>
              <Textarea
                id="message"
                name="message"
                rows="5"
                value={formData.message}
                onChange={handleChange}
                className="resize-none rounded-2xl border-border/40 bg-card/30 px-4 py-4 text-base backdrop-blur-sm transition-all duration-500 focus-visible:border-primary focus-visible:bg-card/50 focus-visible:ring-2 focus-visible:ring-primary/40 shadow-md"
                placeholder="Share the details of your project or inquiry."
                required
              />
              {errors.message && <FieldError>{errors.message}</FieldError>}
            </Field>

            <Field orientation="horizontal" className="mt-2 sm:col-span-2">
              <Checkbox
                id="for_work"
                checked={formData.for_work}
                onCheckedChange={handleCheckboxChange}
                className="border-border/60 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <FieldContent>
                <FieldLabel
                  htmlFor="for_work"
                  className="cursor-pointer text-sm font-light leading-relaxed text-muted-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  This inquiry is regarding a paid project, role, or collaboration.
                </FieldLabel>
              </FieldContent>
            </Field>
          </FieldGroup>

          <Button
            type="submit"
            size="lg"
            disabled={loading || preview}
            className="mt-10 h-14 w-full rounded-full px-8 text-base font-semibold shadow-lg transition-all duration-500 hover:scale-[1.02] hover:shadow-xl sm:w-auto"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 size-5 animate-spin" />
                Sending...
              </>
            ) : (
              preview ? "Sending disabled in preview" : "Send Message"
            )}
          </Button>
        </form>
      </div>
    </section>
  )
}
