"use client";

import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

interface LegalDocumentProps {
    filePath: string;
    title: string;
}

const LegalDocument: React.FC<LegalDocumentProps> = ({ filePath, title }) => {
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setLoading(true);
        setError(null);

        fetch(filePath)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to load document');
                }
                return response.text();
            })
            .then(text => {
                setContent(text);
                setLoading(false);
            })
            .catch(error => {
                console.error('Error loading markdown:', error);
                setError('Failed to load document. Please try again later.');
                setLoading(false);
            });
    }, [filePath]);

    return (
        <Card className="w-full mx-auto bg-white/90 backdrop-blur-sm border-purple-200/50 shadow-xl">
            <CardHeader className="border-b border-purple-100/50 bg-gradient-to-r from-purple-50/50 to-pink-50/50">
                <h1 className="text-3xl font-bold text-center bg-gradient-to-r from-purple-900 to-pink-800 bg-clip-text text-transparent pb-1">{title}</h1>
            </CardHeader>
            <CardContent className="prose prose-lg prose-purple max-w-none min-h-[200px] p-8">
                {loading ? (
                    <div className="flex items-center justify-center h-[200px]">
                        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                    </div>
                ) : error ? (
                    <div className="text-center text-red-600 py-8">
                        {error}
                    </div>
                ) : (
                    <ReactMarkdown
                        components={{
                            h1: ({ children }) => <h1 className="text-3xl font-bold mt-8 mb-4 bg-gradient-to-r from-purple-900 to-pink-800 bg-clip-text text-transparent pb-1">{children}</h1>,
                            h2: ({ children }) => <h2 className="text-2xl font-semibold mt-8 mb-4 text-purple-900">{children}</h2>,
                            h3: ({ children }) => <h3 className="text-xl font-medium mt-6 mb-3 text-purple-800">{children}</h3>,
                            ul: ({ children }) => <ul className="list-disc pl-6 mb-6 space-y-2">{children}</ul>,
                            ol: ({ children }) => <ol className="list-decimal pl-6 mb-6 space-y-2">{children}</ol>,
                            li: ({ children }) => <li className="mb-2 text-secondary-700 leading-relaxed">{children}</li>,
                            p: ({ children }) => <p className="mb-4 text-secondary-700 leading-relaxed">{children}</p>,
                            strong: ({ children }) => <strong className="font-semibold text-purple-900">{children}</strong>,
                            a: ({ children, href }) => <a href={href} className="text-purple-600 hover:text-pink-600 underline transition-colors">{children}</a>,
                        }}
                    >
                        {content}
                    </ReactMarkdown>
                )}
            </CardContent>
        </Card>
    );
};

export default LegalDocument;