import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { GuestService } from './guest.service';
import { GuestAccessDto } from './dto/guest-access.dto';

// No guards here by design — a guest has no token yet at this point.
// This is the one endpoint in the whole backend that's intentionally public.
@Controller('guest')
export class GuestController {
  constructor(private readonly guestService: GuestService) {}

  @Post('access')
  @HttpCode(HttpStatus.OK)
  access(@Body() dto: GuestAccessDto) {
    return this.guestService.access(dto);
  }
}