import { useState, useRef, useEffect } from "react";
import { 
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Image,
  Code,
  Quote,
  Minus,
  Calendar,
  Table,
  Plus,
  GripVertical
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger 
} from "@/components/ui/popover";

export type BlockType = 
  | 'text' 
  | 'heading1' 
  | 'heading2' 
  | 'heading3' 
  | 'bulletList' 
  | 'numberedList' 
  | 'quote' 
  | 'code' 
  | 'divider' 
  | 'image'
  | 'database'
  | 'calendar';

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  properties?: Record<string, any>;
}

interface BlockEditorProps {
  blocks: Block[];
  onBlocksChange: (blocks: Block[]) => void;
  onBlockSelect: (blockId: string) => void;
  selectedBlockId?: string;
}

const blockTypes = [
  { type: 'text' as BlockType, icon: Type, label: 'Texto', description: 'Apenas comece escrevendo texto simples.' },
  { type: 'heading1' as BlockType, icon: Heading1, label: 'Título 1', description: 'Título de seção grande.' },
  { type: 'heading2' as BlockType, icon: Heading2, label: 'Título 2', description: 'Título de seção médio.' },
  { type: 'heading3' as BlockType, icon: Heading3, label: 'Título 3', description: 'Título de seção pequeno.' },
  { type: 'bulletList' as BlockType, icon: List, label: 'Lista com bullets', description: 'Crie uma lista simples.' },
  { type: 'numberedList' as BlockType, icon: ListOrdered, label: 'Lista numerada', description: 'Crie uma lista com números.' },
  { type: 'quote' as BlockType, icon: Quote, label: 'Citação', description: 'Capture uma citação.' },
  { type: 'code' as BlockType, icon: Code, label: 'Código', description: 'Capture um trecho de código.' },
  { type: 'divider' as BlockType, icon: Minus, label: 'Divisor', description: 'Divida visualmente seu conteúdo.' },
  { type: 'image' as BlockType, icon: Image, label: 'Imagem', description: 'Carregue ou incorpore com um link.' },
  { type: 'database' as BlockType, icon: Table, label: 'Base de dados', description: 'Crie uma base de dados.' },
  { type: 'calendar' as BlockType, icon: Calendar, label: 'Calendário', description: 'Visualize dados em calendário.' },
];

export default function BlockEditor({ blocks, onBlocksChange, onBlockSelect, selectedBlockId }: BlockEditorProps) {
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashMenuPosition, setSlashMenuPosition] = useState({ top: 0, left: 0 });
  const [currentBlockId, setCurrentBlockId] = useState<string | null>(null);
  const slashMenuRef = useRef<HTMLDivElement>(null);

  // Close slash menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showSlashMenu && slashMenuRef.current && event.target instanceof Node) {
        if (!slashMenuRef.current.contains(event.target)) {
          setShowSlashMenu(false);
          setCurrentBlockId(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSlashMenu]);

  const addBlock = (type: BlockType, afterId?: string) => {
    const newBlock: Block = {
      id: `block-${Date.now()}`,
      type,
      content: type === 'divider' ? '---' : ''
    };

    let newBlocks: Block[];
    if (afterId) {
      const index = blocks.findIndex(b => b.id === afterId);
      newBlocks = [...blocks];
      newBlocks.splice(index + 1, 0, newBlock);
    } else {
      newBlocks = [...blocks, newBlock];
    }

    onBlocksChange(newBlocks);
    setShowSlashMenu(false);
    setCurrentBlockId(null);
    
    // Focus the new block after a short delay
    setTimeout(() => {
      onBlockSelect(newBlock.id);
      const element = document.querySelector(`[data-testid="block-${newBlock.id}"]`) as HTMLInputElement;
      if (element) {
        element.focus();
      }
    }, 50);
  };

  const updateBlock = (blockId: string, content: string) => {
    const newBlocks = blocks.map(block => 
      block.id === blockId ? { ...block, content } : block
    );
    onBlocksChange(newBlocks);
  };

  const deleteBlock = (blockId: string) => {
    const newBlocks = blocks.filter(block => block.id !== blockId);
    onBlocksChange(newBlocks);
  };

  const handleKeyDown = (e: React.KeyboardEvent, blockId: string) => {
    if (e.key === '/') {
      const target = e.target as HTMLInputElement;
      const block = blocks.find(b => b.id === blockId);
      
      // Only show slash menu if the input is empty or only contains '/'
      if (block && (block.content === '' || block.content === '/')) {
        e.preventDefault(); // Prevent the '/' from being typed
        setTimeout(() => {
          const rect = target.getBoundingClientRect();
          setSlashMenuPosition({
            top: rect.bottom + window.scrollY,
            left: rect.left + window.scrollX
          });
          setCurrentBlockId(blockId);
          setShowSlashMenu(true);
        }, 0);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      addBlock('text', blockId);
    } else if (e.key === 'Backspace') {
      const block = blocks.find(b => b.id === blockId);
      if (block && block.content === '') {
        e.preventDefault();
        deleteBlock(blockId);
      }
    } else if (e.key === 'Escape') {
      setShowSlashMenu(false);
      setCurrentBlockId(null);
    }
  };

  const renderBlock = (block: Block, index: number) => {
    const isSelected = selectedBlockId === block.id;
    const commonProps = {
      className: `w-full border-none bg-transparent resize-none outline-none focus:ring-0 ${
        isSelected ? 'ring-2 ring-primary/20' : ''
      }`,
      value: block.content,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => 
        updateBlock(block.id, e.target.value),
      onKeyDown: (e: React.KeyboardEvent) => handleKeyDown(e, block.id),
      onClick: () => onBlockSelect(block.id),
      placeholder: getPlaceholderText(block.type),
      'data-testid': `block-${block.id}`
    };

    const renderContent = () => {
      switch (block.type) {
        case 'heading1':
          return (
            <input 
              {...commonProps}
              className={`${commonProps.className} text-3xl font-bold py-2`}
            />
          );
        case 'heading2':
          return (
            <input 
              {...commonProps}
              className={`${commonProps.className} text-2xl font-semibold py-2`}
            />
          );
        case 'heading3':
          return (
            <input 
              {...commonProps}
              className={`${commonProps.className} text-xl font-semibold py-1`}
            />
          );
        case 'bulletList':
          return (
            <div className="flex items-start gap-2">
              <span className="mt-2 text-muted-foreground">•</span>
              <input {...commonProps} />
            </div>
          );
        case 'numberedList':
          return (
            <div className="flex items-start gap-2">
              <span className="mt-2 text-muted-foreground">{index + 1}.</span>
              <input {...commonProps} />
            </div>
          );
        case 'quote':
          return (
            <div className="border-l-4 border-muted pl-4">
              <input 
                {...commonProps}
                className={`${commonProps.className} text-muted-foreground italic`}
              />
            </div>
          );
        case 'code':
          return (
            <div className="bg-muted rounded-md p-3 font-mono text-sm">
              <textarea 
                {...commonProps}
                className={`${commonProps.className} bg-transparent min-h-[60px]`}
                rows={3}
              />
            </div>
          );
        case 'divider':
          return (
            <div className="flex items-center gap-2 py-4">
              <div className="flex-1 border-t border-border"></div>
            </div>
          );
        case 'image':
          return (
            <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
              <Image className="mx-auto h-12 w-12 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">Clique para carregar uma imagem</p>
            </div>
          );
        case 'database':
          return (
            <div className="border border-border rounded-lg p-4 bg-muted/50">
              <div className="flex items-center gap-2 mb-2">
                <Table className="h-5 w-5" />
                <input 
                  {...commonProps}
                  placeholder="Base de dados sem título"
                  className={`${commonProps.className} font-semibold`}
                />
              </div>
              <p className="text-xs text-muted-foreground">Clique para configurar propriedades</p>
            </div>
          );
        default:
          return <input {...commonProps} className={`${commonProps.className} py-1`} />;
      }
    };

    return (
      <div key={block.id} className="group relative flex items-start gap-2 py-1">
        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 mt-1">
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0 cursor-grab hover-elevate"
            data-testid={`drag-handle-${block.id}`}
          >
            <GripVertical className="h-3 w-3" />
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0 hover-elevate"
                data-testid={`add-block-${block.id}`}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start">
              <div className="p-2">
                <p className="text-xs text-muted-foreground mb-2 px-2">Blocos básicos</p>
                {blockTypes.map(blockType => (
                  <button
                    key={blockType.type}
                    onClick={() => addBlock(blockType.type, block.id)}
                    className="flex items-start gap-3 w-full p-2 hover:bg-muted rounded-md text-left hover-elevate"
                    data-testid={`add-${blockType.type}`}
                  >
                    <blockType.icon className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{blockType.label}</p>
                      <p className="text-xs text-muted-foreground">{blockType.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>
        
        <div className="flex-1 min-w-0">
          {renderContent()}
        </div>
      </div>
    );
  };

  const getPlaceholderText = (type: BlockType): string => {
    switch (type) {
      case 'heading1': return 'Título 1';
      case 'heading2': return 'Título 2';
      case 'heading3': return 'Título 3';
      case 'bulletList': return 'Item da lista';
      case 'numberedList': return 'Item da lista';
      case 'quote': return 'Citação vazia';
      case 'code': return 'Digite seu código aqui...';
      case 'database': return 'Base de dados sem título';
      default: return 'Digite \'/\' para ver comandos';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      {blocks.length === 0 ? (
        <div className="py-8">
          <input
            placeholder="Digite '/' para comandos ou apenas comece a escrever..."
            className="w-full text-lg border-none bg-transparent outline-none focus:ring-0"
            onKeyDown={(e) => {
              if (e.key === '/') {
                e.preventDefault();
                setTimeout(() => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setSlashMenuPosition({
                    top: rect.bottom + window.scrollY,
                    left: rect.left + window.scrollX
                  });
                  setCurrentBlockId(null);
                  setShowSlashMenu(true);
                }, 0);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                addBlock('text');
              }
            }}
            data-testid="initial-input"
          />
        </div>
      ) : (
        <div className="space-y-2">
          {blocks.map((block, index) => renderBlock(block, index))}
        </div>
      )}

      {showSlashMenu && (
        <div 
          ref={slashMenuRef}
          className="fixed bg-popover border border-border rounded-lg shadow-xl p-2 z-[100] w-80"
          style={{ 
            top: slashMenuPosition.top + 5,
            left: slashMenuPosition.left 
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="max-h-80 overflow-y-auto">
            <p className="text-xs text-muted-foreground mb-2 px-2 font-medium">Blocos básicos</p>
            {blockTypes.map(blockType => (
              <button
                key={blockType.type}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Block type selected:', blockType.type);
                  addBlock(blockType.type, currentBlockId || undefined);
                }}
                className="flex items-start gap-3 w-full p-3 hover:bg-accent rounded-md text-left transition-colors border-0 bg-transparent"
                data-testid={`slash-${blockType.type}`}
              >
                <blockType.icon className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{blockType.label}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{blockType.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}