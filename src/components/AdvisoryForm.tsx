import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { SeverityBadge } from "./SeverityBadge";
import { useToast } from "@/hooks/use-toast";
import { Brain, Loader2 } from "lucide-react";

export interface AdvisoryData {
  id: string;
  name: string;
  attackType: string;
  vulnerability: string;
  severity: "critical" | "high" | "medium" | "low" | "informational";
  cvssScore?: string;
  date: string;
  threatActor: string;
  deliveryMethod: string;
  summary: string;
  readMoreLink: string;
  mitigation: string;
  references: string;
}

interface AdvisoryFormProps {
  advisory: AdvisoryData;
  onUpdate: (advisory: AdvisoryData) => void;
  index: number;
}

export function AdvisoryForm({ advisory, onUpdate, index }: AdvisoryFormProps) {
  const [isFetching, setIsFetching] = useState(false);
  const { toast } = useToast();
  
  const defaultValues = {
    name: advisory.name || "",
    attackType: advisory.attackType || "",
    vulnerability: advisory.vulnerability || "",
    severity: advisory.severity || "informational",
    cvssScore: advisory.cvssScore || "",
    threatActor: advisory.threatActor || "",
    deliveryMethod: advisory.deliveryMethod || "",
    summary: advisory.summary || "",
    readMoreLink: advisory.readMoreLink || "",
    mitigation: advisory.mitigation || "",
    references: advisory.references || ""
  };

  const form = useForm({
    defaultValues,
    mode: "onChange"
  });

  const onSubmit = (data: any) => {
    onUpdate({
      ...advisory,
      ...data
    });
  };

  // Watch for changes and update parent
  const watchedValues = form.watch();
  useEffect(() => {
    onUpdate({
      ...advisory,
      ...watchedValues
    });
  }, [watchedValues, advisory, onUpdate]);

  const fetchThreatIntelligence = async () => {
    const readMoreUrl = form.getValues("readMoreLink");
    
    if (!readMoreUrl) {
      toast({
        variant: "destructive",
        title: "Missing URL",
        description: "Please enter a Read More Link first."
      });
      return;
    }

    setIsFetching(true);
    
    try {
      const response = await fetch(`https://threat-note-ai.onrender.com/webhook/e6161172-7766-489e?url=${encodeURIComponent(readMoreUrl)}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch threat intelligence');
      }
      
      const data = await response.json();
      
      // Map API response to form fields
      if (data.advisoryTitle) form.setValue("name", data.advisoryTitle);
      if (data.attackType) form.setValue("attackType", data.attackType);
      if (data.vulnerability) form.setValue("vulnerability", data.vulnerability);
      if (data.summary) form.setValue("summary", data.summary);
      if (data.threatActor) form.setValue("threatActor", data.threatActor);
      if (data.deliveryMethod) form.setValue("deliveryMethod", data.deliveryMethod);
      if (data.severity) form.setValue("severity", data.severity.toLowerCase() as any);
      if (data.cvssScore) form.setValue("cvssScore", data.cvssScore);
      
      // Handle recommendedActions array -> mitigation string
      if (data.recommendedActions && Array.isArray(data.recommendedActions)) {
        const mitigation = data.recommendedActions.join('\n• ');
        form.setValue("mitigation", mitigation ? '• ' + mitigation : '');
      }
      
      // Note: References field will be filled by end user
      
      toast({
        title: "Threat Intelligence Fetched",
        description: "Advisory fields have been auto-populated successfully."
      });
      
    } catch (error) {
      toast({
        variant: "destructive", 
        title: "Fetch Failed",
        description: "Unable to fetch threat intelligence. Please try again."
      });
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <Card className="card-corporate animate-slide-up hover-glow" style={{ animationDelay: `${index * 150}ms` }}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between text-xl font-semibold text-primary">
          <span>Threat Advisory #{index + 1}</span>
          <div className="severity-badge-hover">
            <SeverityBadge severity={advisory.severity} />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-primary">
                    Name *
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter threat/vulnerability name"
                      className="input-ltim"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="attackType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-primary">
                      Attack Type *
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., Remote Code Execution"
                        className="input-ltim"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="severity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-primary">
                      Severity *
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="select-ltim">
                          <SelectValue placeholder="Select severity level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="informational">Informational</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="cvssScore"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-primary">
                    CVSS Score (optional)
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., 9.8, 7.5, or 'Not Found'"
                      className="input-ltim"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            </div>

            <FormField
              control={form.control}
              name="vulnerability"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-primary">
                    Vulnerability *
                  </FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe the vulnerability"
                      className="textarea-ltim min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="threatActor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-primary">
                      Threat Actor
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., APT Group Name"
                        className="input-ltim"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="deliveryMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-primary">
                      Delivery Method
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., Email, Exploit Kit"
                        className="input-ltim"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-primary">
                    Summary *
                  </FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Brief description of the threat advisory"
                      className="textarea-ltim min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="readMoreLink"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-primary">
                    Read More Link
                  </FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input 
                        placeholder="https://example.com/detailed-report"
                        className="input-ltim flex-1"
                        {...field}
                      />
                    </FormControl>
                    <Button
                      type="button"
                      onClick={fetchThreatIntelligence}
                      disabled={isFetching || !field.value}
                      className="btn-ltim-accent shrink-0"
                      size="sm"
                    >
                      {isFetching ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Fetching...
                        </>
                      ) : (
                        <>
                          <Brain className="w-4 h-4 mr-2" />
                          AI Extract
                        </>
                      )}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mitigation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-primary">
                    Mitigation *
                  </FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Recommended actions and mitigation steps"
                      className="textarea-ltim min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="references"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-primary">
                    References (comma-separated URLs, 1-3 links)
                  </FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="https://example.com/advisory, https://cve.mitre.org, https://nvd.nist.gov"
                      className="textarea-ltim"
                      value={field.value || ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}