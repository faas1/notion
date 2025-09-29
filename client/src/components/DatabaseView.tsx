import { useState } from "react";
import { 
  Table, 
  Calendar, 
  Grid3x3, 
  List, 
  Image as ImageIcon,
  History,
  Plus,
  Filter,
  ArrowUpDown,
  MoreHorizontal,
  Edit,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export type DatabaseViewType = 'table' | 'board' | 'list' | 'calendar' | 'gallery' | 'timeline';

export interface DatabaseProperty {
  id: string;
  name: string;
  type: 'text' | 'number' | 'select' | 'multiselect' | 'date' | 'person' | 'files' | 'url' | 'email' | 'phone' | 'formula' | 'relation' | 'rollup';
  options?: string[];
}

export interface DatabaseRow {
  id: string;
  properties: Record<string, any>;
}

interface DatabaseViewProps {
  title: string;
  properties: DatabaseProperty[];
  rows: DatabaseRow[];
  viewType: DatabaseViewType;
  onViewTypeChange: (type: DatabaseViewType) => void;
  onRowAdd: () => void;
  onRowEdit: (rowId: string) => void;
  onRowDelete: (rowId: string) => void;
  onPropertyAdd: () => void;
}

const viewTypes = [
  { type: 'table' as DatabaseViewType, icon: Table, label: 'Tabela' },
  { type: 'board' as DatabaseViewType, icon: Grid3x3, label: 'Quadro' },
  { type: 'list' as DatabaseViewType, icon: List, label: 'Lista' },
  { type: 'calendar' as DatabaseViewType, icon: Calendar, label: 'Calendário' },
  { type: 'gallery' as DatabaseViewType, icon: ImageIcon, label: 'Galeria' },
  { type: 'timeline' as DatabaseViewType, icon: History, label: 'Linha do tempo' }
];

export default function DatabaseView({ 
  title, 
  properties, 
  rows, 
  viewType, 
  onViewTypeChange,
  onRowAdd,
  onRowEdit,
  onRowDelete,
  onPropertyAdd
}: DatabaseViewProps) {
  const [filters, setFilters] = useState<any[]>([]);
  const [sorts, setSorts] = useState<any[]>([]);

  const renderProperty = (property: DatabaseProperty, value: any) => {
    if (!value && value !== 0) return <span className="text-muted-foreground">Vazio</span>;

    switch (property.type) {
      case 'select':
        return <Badge variant="secondary" className="text-xs">{value}</Badge>;
      case 'multiselect':
        return (
          <div className="flex gap-1 flex-wrap">
            {Array.isArray(value) ? value.map((v, i) => (
              <Badge key={i} variant="secondary" className="text-xs">{v}</Badge>
            )) : null}
          </div>
        );
      case 'date':
        return <span className="text-sm">{new Date(value).toLocaleDateString('pt-BR')}</span>;
      case 'person':
        return (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-xs text-white">
              {value.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm">{value}</span>
          </div>
        );
      case 'url':
        return <a href={value} className="text-primary hover:underline text-sm" target="_blank" rel="noopener noreferrer">{value}</a>;
      case 'email':
        return <a href={`mailto:${value}`} className="text-primary hover:underline text-sm">{value}</a>;
      case 'phone':
        return <a href={`tel:${value}`} className="text-primary hover:underline text-sm">{value}</a>;
      default:
        return <span className="text-sm">{value}</span>;
    }
  };

  const renderTableView = () => (
    <div className="border border-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {properties.map(property => (
                <th key={property.id} className="text-left p-3 font-medium text-sm">
                  <div className="flex items-center gap-2">
                    <span>{property.name}</span>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100"
                      data-testid={`sort-${property.id}`}
                    >
                      <ArrowUpDown className="h-3 w-3" />
                    </Button>
                  </div>
                </th>
              ))}
              <th className="w-12 p-3">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onPropertyAdd}
                  className="h-6 w-6 p-0 hover-elevate"
                  data-testid="button-add-property"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id} className="group border-b border-border hover:bg-muted/25">
                {properties.map(property => (
                  <td key={property.id} className="p-3">
                    {renderProperty(property, row.properties[property.id])}
                  </td>
                ))}
                <td className="p-3">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 hover-elevate"
                        data-testid={`row-menu-${row.id}`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onRowEdit(row.id)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => onRowDelete(row.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
            <tr className="hover:bg-muted/25">
              <td colSpan={properties.length + 1} className="p-3">
                <Button
                  variant="ghost"
                  onClick={onRowAdd}
                  className="w-full justify-start text-muted-foreground hover-elevate"
                  data-testid="button-add-row"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo
                </Button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderBoardView = () => (
    <div className="flex gap-6 overflow-x-auto pb-4">
      {['A fazer', 'Em progresso', 'Concluído'].map(status => (
        <div key={status} className="flex-shrink-0 w-80">
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-sm">{status}</h3>
              <Badge variant="secondary" className="text-xs">
                {rows.filter(row => row.properties.status === status).length}
              </Badge>
            </div>
            
            <div className="space-y-3">
              {rows
                .filter(row => row.properties.status === status)
                .map(row => (
                  <div 
                    key={row.id} 
                    className="bg-background border border-border rounded-lg p-3 hover:shadow-sm transition-shadow cursor-pointer hover-elevate"
                    onClick={() => onRowEdit(row.id)}
                    data-testid={`board-card-${row.id}`}
                  >
                    <h4 className="font-medium text-sm mb-2">
                      {row.properties.title || 'Sem título'}
                    </h4>
                    {row.properties.tags && (
                      <div className="flex gap-1 flex-wrap">
                        {Array.isArray(row.properties.tags) ? row.properties.tags.map((tag, i) => (
                          <Badge key={i} variant="outline" className="text-xs">{tag}</Badge>
                        )) : null}
                      </div>
                    )}
                  </div>
                ))}
              
              <Button
                variant="ghost"
                onClick={onRowAdd}
                className="w-full justify-start text-muted-foreground hover-elevate"
                data-testid={`add-card-${status}`}
              >
                <Plus className="h-4 w-4 mr-2" />
                Novo
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderListView = () => (
    <div className="space-y-2">
      {rows.map(row => (
        <div 
          key={row.id}
          className="flex items-center gap-4 p-3 border border-border rounded-lg hover:bg-muted/25 cursor-pointer hover-elevate"
          onClick={() => onRowEdit(row.id)}
          data-testid={`list-item-${row.id}`}
        >
          <div className="flex-1">
            <h4 className="font-medium text-sm">
              {row.properties.title || 'Sem título'}
            </h4>
            {row.properties.description && (
              <p className="text-xs text-muted-foreground mt-1">
                {row.properties.description}
              </p>
            )}
          </div>
          
          {properties.slice(1).map(property => (
            <div key={property.id} className="text-sm">
              {renderProperty(property, row.properties[property.id])}
            </div>
          ))}
        </div>
      ))}
      
      <Button
        variant="ghost"
        onClick={onRowAdd}
        className="w-full justify-start text-muted-foreground hover-elevate"
        data-testid="button-add-list-item"
      >
        <Plus className="h-4 w-4 mr-2" />
        Novo item
      </Button>
    </div>
  );

  const renderView = () => {
    switch (viewType) {
      case 'board':
        return renderBoardView();
      case 'list':
        return renderListView();
      case 'calendar':
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4" />
            <p>Visualização de calendário em desenvolvimento</p>
          </div>
        );
      case 'gallery':
        return (
          <div className="text-center py-12 text-muted-foreground">
            <ImageIcon className="h-12 w-12 mx-auto mb-4" />
            <p>Visualização de galeria em desenvolvimento</p>
          </div>
        );
      case 'timeline':
        return (
          <div className="text-center py-12 text-muted-foreground">
            <History className="h-12 w-12 mx-auto mb-4" />
            <p>Visualização de linha do tempo em desenvolvimento</p>
          </div>
        );
      default:
        return renderTableView();
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{title}</h1>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            className="hover-elevate"
            data-testid="button-filter"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtro
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className="hover-elevate"
            data-testid="button-sort"
          >
            <ArrowUpDown className="h-4 w-4 mr-2" />
            Classificar
          </Button>
        </div>
      </div>

      {/* View Selector */}
      <div className="flex items-center gap-2 border-b border-border pb-2">
        {viewTypes.map(view => {
          const Icon = view.icon;
          return (
            <Button
              key={view.type}
              variant={viewType === view.type ? "default" : "ghost"}
              size="sm"
              onClick={() => onViewTypeChange(view.type)}
              className="flex items-center gap-2 hover-elevate"
              data-testid={`view-${view.type}`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{view.label}</span>
            </Button>
          );
        })}
      </div>

      {/* Content */}
      <div className="min-h-96">
        {renderView()}
      </div>
    </div>
  );
}