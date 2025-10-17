import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Download, Filter } from "lucide-react";

export default function Reports() {
  const [selectedProject, setSelectedProject] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [reportType, setReportType] = useState<string>("sales");

  const { data: projects } = useQuery<any[]>({
    queryKey: ["/api/projects"],
  });

  const { data: salesReport } = useQuery<any[]>({
    queryKey: ["/api/reports/sales", selectedProject],
    enabled: reportType === "sales",
  });

  const { data: plotsReport } = useQuery<any[]>({
    queryKey: ["/api/reports/plots", selectedProject, selectedStatus],
    enabled: reportType === "plots",
  });

  const { data: leadsReport } = useQuery<any[]>({
    queryKey: ["/api/reports/leads"],
    enabled: reportType === "leads",
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Reports</h1>
          <p className="text-muted-foreground mt-1">Generate and analyze business reports</p>
        </div>
        <Button data-testid="button-export-report">
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Report Filters</CardTitle>
            <Filter className="w-5 h-5 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Report Type</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger data-testid="select-report-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">Sales Report</SelectItem>
                  <SelectItem value="plots">Plots Report</SelectItem>
                  <SelectItem value="leads">Leads Report</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Project</label>
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger data-testid="select-report-project">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Projects</SelectItem>
                  {projects?.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {reportType === "plots" && (
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Status</label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger data-testid="select-report-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Available">Available</SelectItem>
                    <SelectItem value="Booked">Booked</SelectItem>
                    <SelectItem value="Sold">Sold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {reportType === "sales" && (
        <Card>
          <CardHeader>
            <CardTitle>Sales Report</CardTitle>
          </CardHeader>
          <CardContent>
            {!salesReport || salesReport.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No sales data</h3>
                <p className="text-muted-foreground">Sales data will appear here</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Month</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Total Sales</TableHead>
                      <TableHead>Revenue</TableHead>
                      <TableHead>Executive</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {salesReport.map((row, index) => (
                      <TableRow key={index}>
                        <TableCell>{row.month}</TableCell>
                        <TableCell>{row.project}</TableCell>
                        <TableCell className="font-medium">{row.totalSales}</TableCell>
                        <TableCell className="font-bold text-green-500">
                          ₹{row.revenue?.toLocaleString()}
                        </TableCell>
                        <TableCell>{row.executive}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {reportType === "plots" && (
        <Card>
          <CardHeader>
            <CardTitle>Plots Report</CardTitle>
          </CardHeader>
          <CardContent>
            {!plotsReport || plotsReport.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No plots data</h3>
                <p className="text-muted-foreground">Filter plots to see data</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Plot Number</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {plotsReport.map((plot) => (
                      <TableRow key={plot.id}>
                        <TableCell className="font-medium">{plot.plotNumber}</TableCell>
                        <TableCell>{plot.projectName}</TableCell>
                        <TableCell>{plot.size} sq ft</TableCell>
                        <TableCell className="font-bold">₹{Number(plot.price).toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              plot.status === "Available"
                                ? "bg-green-500 text-white"
                                : plot.status === "Booked"
                                ? "bg-yellow-500 text-white"
                                : "bg-red-500 text-white"
                            }
                          >
                            {plot.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {reportType === "leads" && (
        <Card>
          <CardHeader>
            <CardTitle>Leads Report</CardTitle>
          </CardHeader>
          <CardContent>
            {!leadsReport || leadsReport.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No leads data</h3>
                <p className="text-muted-foreground">Leads data will appear here</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Lead Name</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead>Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leadsReport.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell className="font-medium">{lead.name}</TableCell>
                        <TableCell>{lead.source}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              lead.status === "New"
                                ? "bg-blue-500 text-white"
                                : lead.status === "Contacted"
                                ? "bg-purple-500 text-white"
                                : lead.status === "Site Visit"
                                ? "bg-orange-500 text-white"
                                : lead.status === "Negotiation"
                                ? "bg-amber-500 text-white"
                                : "bg-green-500 text-white"
                            }
                          >
                            {lead.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{lead.assignedToName || "Unassigned"}</TableCell>
                        <TableCell>{new Date(lead.createdAt).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
