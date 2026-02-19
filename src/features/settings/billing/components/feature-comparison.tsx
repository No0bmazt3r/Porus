import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { featureComparison } from '../data/tiers'

export function FeatureComparison() {
  return (
    <Card>
      <CardHeader className='border-b'>
        <CardTitle className='text-base'>Full Feature Comparison</CardTitle>
      </CardHeader>
      <CardContent className='p-0'>
        <Table>
          <TableHeader>
            <TableRow className='bg-muted/50'>
              <TableHead className='w-1/2'>Feature</TableHead>
              <TableHead className='text-center'>Free</TableHead>
              <TableHead className='text-center font-semibold text-primary'>
                Pro
              </TableHead>
              <TableHead className='text-center'>Enterprise</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {featureComparison.map((row, i) => (
              <TableRow key={i}>
                <TableCell className='font-medium'>{row.feature}</TableCell>
                <TableCell className='text-center text-muted-foreground'>
                  {row.free}
                </TableCell>
                <TableCell
                  className={cn('text-center font-medium text-primary')}
                >
                  {row.pro}
                </TableCell>
                <TableCell className='text-center'>{row.enterprise}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
